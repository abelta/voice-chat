import { useState, useRef, useCallback, useEffect } from 'react'

export function useMicrophone() {
  const [isListening, setIsListening] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [audioLevel, setAudioLevel] = useState(0)
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([])
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('auto')
  const streamRef = useRef<MediaStream | null>(null)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const audioCtxRef = useRef<AudioContext | null>(null)
  const animationRef = useRef<number | null>(null)

  // VAD state
  const isSpeakingRef = useRef(false)
  const lastSpeechMsRef = useRef<number>(0)
  const chunkBufferRef = useRef<Blob[]>([])
  const totalBytesRef = useRef<number>(0)
  const MAX_SEGMENT_BYTES = 10 * 1024 * 1024 // 10MB cap per segment
  const VAD_THRESHOLD_RMS = 0.04 // increased threshold to reduce false positives from noise
  const VAD_MIN_SILENCE_MS = 800 // increased silence duration for more stable detection

  // Enumerate devices on mount
  useEffect(() => {
    const loadDevices = async () => {
      const deviceList = await navigator.mediaDevices.enumerateDevices()
      setDevices(deviceList.filter((d) => d.kind === 'audioinput'))
    }
    loadDevices()
    // Listen for device changes
    navigator.mediaDevices.addEventListener('devicechange', loadDevices)
    return () => navigator.mediaDevices.removeEventListener('devicechange', loadDevices)
  }, [])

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
      let deviceId: string | undefined

      if (selectedDeviceId === 'auto') {
        // Auto-select: Find a non-Bluetooth microphone to preserve audio quality
        const deviceList = await navigator.mediaDevices.enumerateDevices()
        const audioInputs = deviceList.filter((d) => d.kind === 'audioinput')
        const nonBluetoothMic = audioInputs.find(
          (d) =>
            !d.label.toLowerCase().includes('bluetooth') &&
            !d.label.toLowerCase().includes('headset'),
        )
        deviceId = nonBluetoothMic?.deviceId
      } else {
        // Use explicitly selected device
        deviceId = selectedDeviceId
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          deviceId: deviceId ? { exact: deviceId } : undefined,
          echoCancellation: false, // Disable - can distort speech
          noiseSuppression: false, // Disable - can remove important frequencies
          autoGainControl: true, // Keep enabled - helps with consistent levels
          sampleRate: 48000,
          channelCount: 1,
        },
      })
      streamRef.current = stream

      // Analysis using AudioContext with explicit high sample rate
      // Create context with matching sample rate to prevent system resampling
      const audioContext = new AudioContext({
        sampleRate: 48000,
        latencyHint: 'interactive',
      })
      audioCtxRef.current = audioContext
      const analyser = audioContext.createAnalyser()
      analyser.fftSize = 2048
      const source = audioContext.createMediaStreamSource(stream)
      // Connect to analyser but DO NOT connect to destination
      // This prevents the audio routing from forcing system into low-quality mode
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

      // Use ScriptProcessorNode to capture raw audio samples at 48kHz
      // This gives us clean PCM data without the fragmentation issues of MediaRecorder
      const bufferSize = 4096
      const scriptNode = audioContext.createScriptProcessor(bufferSize, 1, 1)

      scriptNode.onaudioprocess = (event) => {
        if (isSpeakingRef.current) {
          const inputData = event.inputBuffer.getChannelData(0)
          // Convert float32 to int16 and buffer it
          const int16Data = new Int16Array(inputData.length)
          for (let i = 0; i < inputData.length; i++) {
            int16Data[i] = Math.max(-1, Math.min(1, inputData[i])) * 0x7fff
          }

          chunkBufferRef.current.push(new Blob([int16Data], { type: 'audio/pcm' }))
          totalBytesRef.current += int16Data.byteLength

          // Flush if segment grows too large
          if (totalBytesRef.current >= MAX_SEGMENT_BYTES) {
            isSpeakingRef.current = false
            void sendBufferedSegment()
          }
        }
      }

      source.connect(scriptNode)
      scriptNode.connect(audioContext.destination)

      setIsListening(true)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to access microphone')
      setIsListening(false)
    }
  }, [sendBufferedSegment, selectedDeviceId])

  const stopListening = useCallback(() => {
    // Flush any remaining segment
    void sendBufferedSegment()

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

  return {
    isListening,
    error,
    audioLevel,
    devices,
    selectedDeviceId,
    setSelectedDeviceId,
    startListening,
    stopListening,
  }
}
