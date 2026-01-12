import sys
import struct

def process_audio_chunk(audio_data):
    """Process incoming audio data"""
    # Add your audio processing logic here
    # For example: speech-to-text, audio analysis, etc.
    print(f"Received audio segment of size: {len(audio_data)} bytes", file=sys.stderr)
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
