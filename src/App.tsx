import { useEffect, useState } from 'react'

import AudioBar from '@/components/AudioBar'
import DeviceSelector from '@/components/DeviceSelector'
import LanguageSelector from '@/components/LanguageSelector'
import ModelProgress from '@/components/ModelProgress'
import useMicrophone from '@/hooks/useMicrophone'

const App = () => {
  const {
    isListening,
    error,
    selectedDeviceId,
    setSelectedDeviceId,
    startListening,
    stopListening,
  } = useMicrophone()

  const [transcripts, setTranscripts] = useState<string[]>([])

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

  // Restart when device changes
  useEffect(() => {
    if (isListening) {
      void stopListening()
      setTimeout(() => void startListening(), 100)
    }
  }, [selectedDeviceId])

  // Always start listening on mount; stop on unmount.
  useEffect(() => {
    void startListening()
    return () => void stopListening()
  }, [])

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

        <ModelProgress className="mb-4" />

        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-6 shadow-lg shadow-slate-900/50">
          <p className="mb-4 text-sm font-semibold text-slate-200">Settings</p>
          <LanguageSelector
            className="mb-4"
            value={selectedLanguage}
            onChange={setSelectedLanguage}
          />
          <DeviceSelector
            className="mb-4"
            value={selectedDeviceId}
            onChange={setSelectedDeviceId}
          />

          <AudioBar className="mb-2" />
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

export default App
