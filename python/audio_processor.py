import sys
import struct
import json
import numpy as np
from transformers import pipeline

# Load Whisper tiny model for Spanish transcription
asr_pipeline = None

def initialize_model():
    """Initialize the Whisper model (lazy load)"""
    global asr_pipeline
    if asr_pipeline is None:
        print("Loading Whisper tiny model...", file=sys.stderr)
        sys.stderr.flush()
        asr_pipeline = pipeline(
            "automatic-speech-recognition",
            model="openai/whisper-tiny",
            device=-1,  # CPU
            ignore_warning=True,  # Suppress experimental warnings
        )
        print("Model loaded successfully", file=sys.stderr)
        sys.stderr.flush()

def decode_opus_to_pcm(audio_data: bytes) -> np.ndarray:
    """Convert raw int16 PCM at 48kHz mono to float32 at 16kHz mono"""
    try:
        # Audio data is raw int16 PCM at 48kHz mono from browser AudioContext
        audio_int16 = np.frombuffer(audio_data, dtype=np.int16)

        if len(audio_int16) == 0:
            return np.array([], dtype=np.float32)

        # Convert to float32 normalized [-1, 1]
        audio_float32 = audio_int16.astype(np.float32) / 32768.0

        # Resample from 48kHz to 16kHz using simple decimation (take every 3rd sample)
        # For higher quality, use scipy.signal.resample, but this is fast and good enough
        audio_16khz = audio_float32[::3]

        return audio_16khz

    except Exception as e:
        print(f"Error decoding audio: {e}", file=sys.stderr)
        sys.stderr.flush()
        return np.array([], dtype=np.float32)


def process_audio_chunk(audio_data: bytes):
    """Process incoming audio data and transcribe with Whisper"""
    initialize_model()

    try:
        # Decode Opus to PCM
        audio_array = decode_opus_to_pcm(audio_data)

        if len(audio_array) == 0:
            print("Warning: Empty audio segment", file=sys.stderr)
            sys.stderr.flush()
            return

        print(f"Transcribing {len(audio_array)/16000:.2f}s of audio...", file=sys.stderr)
        sys.stderr.flush()

        # Run ASR - Whisper expects 16kHz mono audio
        result = asr_pipeline(audio_array)
        transcript = result["text"].strip()

        if transcript:
            # Send transcript to stdout as JSON (main process reads this)
            output = json.dumps({"type": "transcript", "text": transcript})
            print(output, flush=True)
            print(f"Transcript: {transcript}", file=sys.stderr)
            sys.stderr.flush()

    except Exception as e:
        print(f"Error transcribing audio: {e}", file=sys.stderr)
        sys.stderr.flush()

def read_exact(n: int) -> bytes:
    """Read exactly n bytes from stdin.buffer, or b'' on EOF"""
    buf = bytearray()
    while len(buf) < n:
        chunk = sys.stdin.buffer.read(n - len(buf))
        if not chunk:
            return b''
        buf.extend(chunk)
    return bytes(buf)

def main():
    print("Python audio processor started", file=sys.stderr)
    sys.stderr.flush()

    MAX_SEGMENT_BYTES = 50 * 1024 * 1024  # safety cap

    while True:
        try:
            # Read 4-byte little-endian length header
            header = read_exact(4)
            if not header:
                break
            (length,) = struct.unpack('<I', header)
            if length <= 0 or length > MAX_SEGMENT_BYTES:
                # Skip unreasonable segment lengths
                # Drain and discard
                _ = read_exact(length) if length > 0 and length <= MAX_SEGMENT_BYTES else b''
                continue

            payload = read_exact(length)
            if not payload:
                break

            process_audio_chunk(payload)

        except Exception as e:
            print(f"Error processing audio: {e}", file=sys.stderr)
            sys.stderr.flush()

if __name__ == "__main__":
    main()
