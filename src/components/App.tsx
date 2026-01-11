import { useMicrophone } from '../hooks/useMicrophone'

export default function App() {
  const { isListening, error, audioLevel, startListening, stopListening } = useMicrophone()

  const handleToggle = () => {
    if (isListening) {
      stopListening()
    } else {
      startListening()
    }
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
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-6 shadow-lg shadow-slate-900/50">
          <p className="mb-4 text-sm font-semibold text-slate-200">Microphone</p>
          <button
            onClick={handleToggle}
            className={`mb-4 rounded-lg px-4 py-2 font-semibold transition-colors ${
              isListening ? 'bg-red-600 hover:bg-red-700' : 'bg-green-600 hover:bg-green-700'
            }`}
          >
            {isListening ? 'Stop Listening' : 'Start Listening'}
          </button>
          <div className="mb-2 h-2 overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full bg-gradient-to-r from-cyan-400 to-blue-500 transition-all duration-100"
              style={{ width: `${(audioLevel / 255) * 100}%` }}
            ></div>
          </div>
          <p className="text-xs text-slate-400">{isListening ? 'Listening...' : 'Not listening'}</p>
          {error && <p className="mt-2 text-xs text-red-400">{error}</p>}
        </div>
      </section>
    </main>
  )
}
