import sys
import struct
import json
import numpy as np
import torch
from transformers import WhisperProcessor, WhisperForConditionalGeneration

# Load Whisper tiny model for transcription
processor = None
model = None

def initialize_model():
    """Initialize the Whisper model (lazy load)"""
    global processor, model
    if processor is None or model is None:
        # Send progress to stdout (main process reads this)
        progress_msg = json.dumps({"type": "model_progress", "status": "loading", "message": "Loading Whisper tiny model..."})
        print(progress_msg, flush=True)
        print("Loading Whisper tiny model...", file=sys.stderr)
        sys.stderr.flush()

        try:
            processor = WhisperProcessor.from_pretrained("openai/whisper-tiny")
            progress_msg = json.dumps({"type": "model_progress", "status": "loading", "message": "Loading model weights..."})
            print(progress_msg, flush=True)

            model = WhisperForConditionalGeneration.from_pretrained("openai/whisper-tiny")
            model.eval()  # Set to evaluation mode

            # Send completion message
            progress_msg = json.dumps({"type": "model_progress", "status": "ready", "message": "Model loaded successfully"})
            print(progress_msg, flush=True)
            print("Model loaded successfully", file=sys.stderr)
            sys.stderr.flush()
        except Exception as e:
            error_msg = json.dumps({"type": "model_progress", "status": "error", "message": f"Error loading model: {str(e)}"})
            print(error_msg, flush=True)
            print(f"Error loading model: {e}", file=sys.stderr)
            sys.stderr.flush()
            raise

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
        # Decode audio to PCM
        audio_array = decode_opus_to_pcm(audio_data)

        if len(audio_array) == 0:
            print("Warning: Empty audio segment", file=sys.stderr)
            sys.stderr.flush()
            return

        duration_s = len(audio_array) / 16000.0
        print(f"Transcribing {duration_s:.2f}s of audio...", file=sys.stderr)
        sys.stderr.flush()

        # Prepare audio for Whisper (expects 16kHz mono)
        inputs = processor(audio_array, sampling_rate=16000, return_tensors="pt")

        # Generate transcription with Spanish language detection
        # Force Spanish to improve accuracy for Spanish speech
        with torch.no_grad():
            predicted_ids = model.generate(
                inputs["input_features"],
                language="es"  # Force Spanish language
            )

        # Decode to text
        transcript = processor.batch_decode(predicted_ids, skip_special_tokens=True)[0].strip()

        if transcript:
            # Send transcript to stdout as JSON (main process reads this)
            output = json.dumps({"type": "transcript", "text": transcript})
            print(output, flush=True)
            print(f"Transcript: {transcript}", file=sys.stderr)
            sys.stderr.flush()
        else:
            print("Warning: Empty transcription result", file=sys.stderr)
            sys.stderr.flush()

    except Exception as e:
        print(f"Error transcribing audio: {e}", file=sys.stderr)
        import traceback
        traceback.print_exc(file=sys.stderr)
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
