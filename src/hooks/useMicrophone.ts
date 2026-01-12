import { useState, useRef, useCallback } from 'react'

export function useMicrophone() {
  const [isListening, setIsListening] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [audioLevel, setAudioLevel] = useState(0)
  const streamRef = useRef<MediaStream | null>(null)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const audioCtxRef = useRef<AudioContext | null>(null)
  const animationRef = useRef<number | null>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)

  // VAD state
  const isSpeakingRef = useRef(false)
  const lastSpeechMsRef = useRef<number>(0)
  const chunkBufferRef = useRef<Blob[]>([])
  const totalBytesRef = useRef<number>(0)
  const MAX_SEGMENT_BYTES = 10 * 1024 * 1024 // 10MB cap per segment
  const VAD_THRESHOLD_RMS = 0.02 // tweak as needed
  const VAD_MIN_SILENCE_MS = 600 // silence duration to consider end-of-speech

  const sendBufferedSegment = useCallback(async () => {
    if (chunkBufferRef.current.length === 0) return
    const blob = new Blob(chunkBufferRef.current, { type: 'audio/webm;codecs=opus' })
    const payload = new Uint8Array(await blob.arrayBuffer())
    // Prefix 4-byte LE length header
    const framed = new Uint8Array(4 + payload.byteLength)
    new DataView(framed.buffer).setUint32(0, payload.byteLength, true)
    framed.set(payload, 4)
    try {
      window.electron?.sendAudioChunk(framed)
    } catch {
      // no-op when electron bridge not available
    }
    chunkBufferRef.current = []
    totalBytesRef.current = 0
  }, [])

  const startListening = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream

      // Analysis
      const audioContext = new AudioContext()
      audioCtxRef.current = audioContext
      const analyser = audioContext.createAnalyser()
      analyser.fftSize = 2048
      const source = audioContext.createMediaStreamSource(stream)
      source.connect(analyser)
      analyserRef.current = analyser

      const updateLevelAndVAD = () => {
        const N = analyser.fftSize
        const data = new Uint8Array(N)
        analyser.getByteTimeDomainData(data)
        // Compute RMS from time-domain samples (normalized -1..1)
        let sumSq = 0
        for (let i = 0; i < N; i++) {
          const x = (data[i] - 128) / 128
          sumSq += x * x
        }
        const rms = Math.sqrt(sumSq / N)
        setAudioLevel(Math.min(255, Math.floor(rms * 255)))

        const now = performance.now()
        if (rms > VAD_THRESHOLD_RMS) {
          lastSpeechMsRef.current = now
          if (!isSpeakingRef.current) {
            isSpeakingRef.current = true // start of speech segment
          }
        } else if (isSpeakingRef.current && now - lastSpeechMsRef.current > VAD_MIN_SILENCE_MS) {
          // end of speech detected
          isSpeakingRef.current = false
          // send buffered audio segment
          void sendBufferedSegment()
        }

        animationRef.current = requestAnimationFrame(updateLevelAndVAD)
      }
      updateLevelAndVAD()

      // Recording (buffer chunks while speaking)
      const mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm;codecs=opus' })
      mediaRecorderRef.current = mediaRecorder

      mediaRecorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          // Only buffer chunks while speaking
          if (isSpeakingRef.current) {
            chunkBufferRef.current.push(event.data)
            totalBytesRef.current += event.data.size
            // Flush if segment grows too large
            if (totalBytesRef.current >= MAX_SEGMENT_BYTES) {
              isSpeakingRef.current = false
              void sendBufferedSegment()
            }
          }
        }
      }

      // Small timeslice for responsive segmentation
      mediaRecorder.start(250)

      setIsListening(true)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to access microphone')
      setIsListening(false)
    }
  }, [sendBufferedSegment])

  const stopListening = useCallback(() => {
    // Flush any remaining segment
    void sendBufferedSegment()

    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop()
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop())
      streamRef.current = null
    }
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current)
      animationRef.current = null
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close()
      audioCtxRef.current = null
    }
    isSpeakingRef.current = false
    setIsListening(false)
    setAudioLevel(0)
  }, [sendBufferedSegment])

  return { isListening, error, audioLevel, startListening, stopListening }
}
