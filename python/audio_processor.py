import sys
import struct
import json
import numpy as np
import torch
from scipy import signal
from transformers import WhisperProcessor, WhisperForConditionalGeneration

# Load Whisper tiny model for transcription
processor = None
model = None
current_language = "es"  # Default to Spanish

def initialize_model():
    """Initialize the Whisper model (lazy load)"""
    global processor, model
    if processor is None or model is None:
        # Send progress to stdout (main process reads this)
        progress_msg = json.dumps({
            "type": "model_progress",
            "status": "loading",
            "message": "Loading Whisper base model...",
            "progress": 5,
        })
        print(progress_msg, flush=True)
        print("Loading Whisper base model...", file=sys.stderr)
        sys.stderr.flush()

        try:
            processor = WhisperProcessor.from_pretrained("openai/whisper-base")
            progress_msg = json.dumps({
                "type": "model_progress",
                "status": "loading",
                "message": "Loading model weights...",
                "progress": 40,
            })
            print(progress_msg, flush=True)

            model = WhisperForConditionalGeneration.from_pretrained("openai/whisper-base")
            model.eval()  # Set to evaluation mode

            # Send completion message
            progress_msg = json.dumps({
                "type": "model_progress",
                "status": "ready",
                "message": "Model loaded successfully",
                "progress": 100,
            })
            print(progress_msg, flush=True)
            print("Model loaded successfully", file=sys.stderr)
            sys.stderr.flush()
        except Exception as e:
            error_msg = json.dumps({
                "type": "model_progress",
                "status": "error",
                "message": f"Error loading model: {str(e)}",
                "progress": 0,
            })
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

        # Resample from 48kHz to 16kHz using scipy (proper filter-based resampling)
        # This preserves audio quality better than simple decimation
        num_samples_16khz = int(len(audio_float32) * 16000 / 48000)
        audio_16khz = signal.resample(audio_float32, num_samples_16khz)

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
        print(f"Transcribing {duration_s:.2f}s of audio with language={current_language}...", file=sys.stderr)
        sys.stderr.flush()

        # Prepare audio for Whisper (expects 16kHz mono)
        inputs = processor(audio_array, sampling_rate=16000, return_tensors="pt")

        # Generate transcription with currently selected language
        with torch.no_grad():
            predicted_ids = model.generate(
                inputs["input_features"],
                language=current_language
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

def read_line() -> str:
    """Read a line from stdin (up to newline), or empty string on EOF"""
    try:
        line = sys.stdin.buffer.readline()
        if not line:
            return ''
        # Remove trailing newline if present
        if line.endswith(b'\n'):
            line = line[:-1]
        return line.decode('utf-8', errors='ignore')
    except Exception as e:
        print(f"Error reading line: {e}", file=sys.stderr)
        sys.stderr.flush()
        return ''

def main():
    global current_language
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

            # Check for special marker for commands (0xFFFFFFFE)
            if length == 0xFFFFFFFE:
                # Read JSON command line
                command_line = read_line()
                if command_line:
                    try:
                        command = json.loads(command_line)
                        if command.get('type') == 'set_language':
                            current_language = command.get('language', 'es')
                            print(f"Language switched to: {current_language}", file=sys.stderr)
                            sys.stderr.flush()
                        elif command.get('type') == 'initialize_model':
                            print("Initializing model on startup...", file=sys.stderr)
                            sys.stderr.flush()
                            initialize_model()
                    except json.JSONDecodeError as e:
                        print(f"Error parsing command: {e}", file=sys.stderr)
                        sys.stderr.flush()
                continue

            if length <= 0 or length > MAX_SEGMENT_BYTES:
                # Skip unreasonable segment lengths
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
