import { useEffect, useState } from 'react'

import { useMicrophone } from '@/hooks/useMicrophone'

export default function App() {
  const {
    isListening,
    error,
    audioLevel,
    devices,
    selectedDeviceId,
    setSelectedDeviceId,
    startListening,
    stopListening,
  } = useMicrophone()

  const [transcripts, setTranscripts] = useState<string[]>([])
  const [modelLoading, setModelLoading] = useState(false)
  const [modelMessage, setModelMessage] = useState<string>('')
  const [selectedLanguage, setSelectedLanguage] = useState<string>('es')

  // Send language preference to main process
  useEffect(() => {
    if (window.electron?.setLanguage) {
      window.electron.setLanguage(selectedLanguage)
    }
  }, [selectedLanguage])

  // Listen for transcripts from Python process
  useEffect(() => {
    if (window.electron?.onTranscript) {
      window.electron.onTranscript((text: string) => {
        setTranscripts((prev) => [...prev, text])
      })
    }
  }, [])

  // Listen for model progress
  useEffect(() => {
    if (window.electron?.onModelProgress) {
      window.electron.onModelProgress((status: string, message: string) => {
        if (status === 'loading') {
          setModelLoading(true)
          setModelMessage(message)
        } else if (status === 'ready') {
          setModelLoading(false)
          setModelMessage('')
        } else if (status === 'error') {
          setModelLoading(false)
          setModelMessage(`Error: ${message}`)
        }
      })
    }
  }, [])

  // Restart when device changes
  useEffect(() => {
    if (isListening) {
      stopListening()
      setTimeout(() => startListening(), 100)
    }
  }, [selectedDeviceId])

  // Always start listening on mount; stop on unmount.
  useEffect(() => {
    startListening()
    return () => stopListening()
  }, [])

  const isBluetooth = (device: MediaDeviceInfo) => {
    const label = device.label.toLowerCase()
    return label.includes('bluetooth') || label.includes('headset')
  }

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <section className="mx-auto flex max-w-3xl flex-col gap-4 px-6 py-12">
        <header className="flex items-center gap-3">
          <div
            className="h-10 w-10 rounded-full bg-gradient-to-br from-cyan-400 via-blue-500 to-indigo-600"
            aria-hidden="true"
          ></div>
          <div>
            <p className="text-sm uppercase tracking-[0.12em] text-slate-400">
              Electron + Vite + Tailwind + React
            </p>
            <h1 className="text-3xl font-semibold tracking-tight">Voice Chat</h1>
          </div>
        </header>
        <p className="text-lg text-slate-300">
          Welcome to your Electron application. React and Tailwind are configured, so you can build
          components with React and style them with utility classes.
        </p>

        {/* Model Loading Progress */}
        {modelLoading && (
          <div className="rounded-xl border border-blue-700 bg-blue-900/40 p-6 shadow-lg">
            <div className="flex items-center gap-3">
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-blue-400 border-t-transparent"></div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-blue-200">{modelMessage}</p>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-700">
                  <div className="h-full w-full animate-pulse bg-gradient-to-r from-blue-400 to-cyan-400"></div>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-6 shadow-lg shadow-slate-900/50">
          <p className="mb-4 text-sm font-semibold text-slate-200">Settings</p>

          {/* Language Selector */}
          <div className="mb-4">
            <label htmlFor="language" className="mb-1.5 block text-xs text-slate-400">
              Language
            </label>
            <select
              id="language"
              value={selectedLanguage}
              onChange={(e) => setSelectedLanguage(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-slate-200 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="es">🇪🇸 Español (Spanish)</option>
              <option value="en">🇬🇧 English</option>
              <option value="fr">🇫🇷 Français (French)</option>
              <option value="de">🇩🇪 Deutsch (German)</option>
              <option value="pt">🇵🇹 Português (Portuguese)</option>
            </select>
          </div>

          {/* Device Selector */}
          <div className="mb-4">
            <label htmlFor="mic-device" className="mb-1.5 block text-xs text-slate-400">
              Input Device
            </label>
            <select
              id="mic-device"
              value={selectedDeviceId}
              onChange={(e) => setSelectedDeviceId(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-slate-200 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="auto">🎯 Auto (Avoid Bluetooth)</option>
              {devices.map((device) => (
                <option key={device.deviceId} value={device.deviceId}>
                  {isBluetooth(device) ? '🎧 ' : '🎤 '}
                  {device.label || `Microphone ${device.deviceId.slice(0, 8)}`}
                </option>
              ))}
            </select>
            <p className="mt-1.5 text-xs text-slate-500">
              ⚠️ Bluetooth mics degrade all system audio quality
            </p>
          </div>

          <div className="mb-2 h-2 overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full bg-gradient-to-r from-cyan-400 to-blue-500 transition-all duration-100"
              style={{ width: `${(audioLevel / 255) * 100}%` }}
            ></div>
          </div>
          <p className="text-xs text-slate-400">
            {isListening ? 'Listening (auto)' : 'Not listening'}
          </p>
          {error && <p className="mt-2 text-xs text-red-400">{error}</p>}
        </div>

        {/* Transcription Display */}
        {transcripts.length > 0 && (
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-6 shadow-lg shadow-slate-900/50">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm font-semibold text-slate-200">Transcriptions</p>
              <button
                onClick={() => setTranscripts([])}
                className="text-xs text-slate-400 hover:text-slate-200 transition-colors"
              >
                Clear
              </button>
            </div>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {transcripts.map((text, idx) => (
                <div
                  key={idx}
                  className="rounded-lg bg-slate-800/50 px-3 py-2 text-sm text-slate-200"
                >
                  {text}
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </main>
  )
}
