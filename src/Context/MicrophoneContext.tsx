import { createContext, useCallback, useEffect, useRef, useState, ReactNode } from 'react'

import useDevices from '@/hooks/useDevices'

interface MicrophoneContextType {
  isListening: boolean
  error: string | null
  audioLevel: number
  selectedDeviceId: string
  setSelectedDeviceId: (deviceId: string) => void
  startListening: () => Promise<void>
  stopListening: () => Promise<void>
  sendBufferedSegment: () => Promise<void>
}

const MicrophoneContext = createContext<MicrophoneContextType | undefined>(undefined)

const MicrophoneProvider = ({ children }: { children: ReactNode }) => {
  const [isListening, setIsListening] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [audioLevel, setAudioLevel] = useState(0)
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('auto')

  const streamRef = useRef<MediaStream | null>(null)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const audioCtxRef = useRef<AudioContext | null>(null)
  const animationRef = useRef<number | null>(null)
  const workletNodeRef = useRef<AudioWorkletNode | null>(null)

  // VAD state
  const isSpeakingRef = useRef(false)
  const lastSpeechMsRef = useRef<number>(0)
  const chunkBufferRef = useRef<Blob[]>([])
  const totalBytesRef = useRef<number>(0)
  const MAX_SEGMENT_BYTES = 10 * 1024 * 1024
  const VAD_THRESHOLD_RMS = 0.04
  const VAD_MIN_SILENCE_MS = 800

  const { devices } = useDevices()

  // Always start listening on mount; stop on unmount.
  useEffect(() => {
    void startListening()
    return () => void stopListening()
  }, [])

  // Restart when device changes
  useEffect(() => {
    if (isListening) {
      void stopListening()
      setTimeout(() => void startListening(), 100)
    }
  }, [selectedDeviceId])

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
        const audioInputs = devices?.filter((d) => d.kind === 'audioinput')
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
            // Notify worklet to start recording
            workletNodeRef.current?.port.postMessage({ command: 'setConfig', isSpeaking: true })
          }
        } else if (isSpeakingRef.current && now - lastSpeechMsRef.current > VAD_MIN_SILENCE_MS) {
          // end of speech detected
          isSpeakingRef.current = false
          // Notify worklet to stop recording
          workletNodeRef.current?.port.postMessage({ command: 'setConfig', isSpeaking: false })
          // send buffered audio segment
          void sendBufferedSegment()
        }

        animationRef.current = requestAnimationFrame(updateLevelAndVAD)
      }
      updateLevelAndVAD()

      // Use AudioWorkletNode to capture raw audio samples at 48kHz
      // This gives us clean PCM data without the fragmentation issues of MediaRecorder
      try {
        await audioContext.audioWorklet.addModule(
          new URL('../audioWorklet.js', import.meta.url).href,
        )
        const workletNode = new AudioWorkletNode(audioContext, 'audio-processor')

        workletNode.port.onmessage = (event: MessageEvent) => {
          if (event.data.type === 'audioData') {
            const int16Data = event.data.audioData
            chunkBufferRef.current.push(new Blob([int16Data], { type: 'audio/pcm' }))
            totalBytesRef.current += int16Data.byteLength

            // Flush if segment grows too large
            if (totalBytesRef.current >= MAX_SEGMENT_BYTES) {
              isSpeakingRef.current = false
              // Notify worklet to stop recording
              workletNode.port.postMessage({ command: 'setConfig', isSpeaking: false })
              void sendBufferedSegment()
            }
          }
        }

        source.connect(workletNode)
        workletNode.connect(audioContext.destination)
        workletNodeRef.current = workletNode
      } catch (err) {
        console.error('Failed to load audio worklet:', err)
        throw new Error('Audio worklet initialization failed')
      }

      setIsListening(true)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to access microphone')
      setIsListening(false)
    }
  }, [sendBufferedSegment, selectedDeviceId])

  const stopListening = useCallback(async () => {
    // Flush any remaining segment and wait for it to complete
    await sendBufferedSegment()

    if (workletNodeRef.current) {
      workletNodeRef.current.disconnect()
      workletNodeRef.current = null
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
      await audioCtxRef.current.close()
      audioCtxRef.current = null
    }
    isSpeakingRef.current = false
    setIsListening(false)
    setAudioLevel(0)
  }, [sendBufferedSegment])

  return (
    <MicrophoneContext.Provider
      value={{
        isListening,
        error,
        audioLevel,
        selectedDeviceId,
        setSelectedDeviceId,
        startListening,
        stopListening,
        sendBufferedSegment,
      }}
    >
      {children}
    </MicrophoneContext.Provider>
  )
}

export { MicrophoneProvider }
export default MicrophoneContext
