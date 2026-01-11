export default function App() {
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
            <h1 className="text-3xl font-semibold tracking-tight">Hello World</h1>
          </div>
        </header>
        <p className="text-lg text-slate-300">
          Welcome to your Electron application. React and Tailwind are configured, so you can build
          components with React and style them with utility classes.
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 shadow-lg shadow-slate-900/50">
            <p className="text-sm font-semibold text-slate-200">Get Started</p>
            <p className="text-sm text-slate-400">
              Edit src/components/App.tsx or add more components to build your UI.
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 shadow-lg shadow-slate-900/50">
            <p className="text-sm font-semibold text-slate-200">Styling</p>
            <p className="text-sm text-slate-400">
              Use Tailwind utility classes; customize the theme in tailwind.config.cjs.
            </p>
          </div>
        </div>
      </section>
    </main>
  )
}
