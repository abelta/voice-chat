import AudioBar from '@/components/AudioBar'
import Drawer from '@/components/Drawer'
import TranscriptsList from '@/components/TranscriptsList'

const App = () => {
  return (
    <main className="min-h-screen bg-white text-black">
      <Drawer />
      <section className="mx-auto flex max-w-3xl flex-col gap-4 px-6 py-12">
        <header className="flex items-center gap-3">
          <h1 className="text-2xl font-bold">Voice Chat</h1>
        </header>

        <AudioBar />
        <div className="rounded-xl border-2 border-black  p-6 shadow-sm shadow-black/20">
          <TranscriptsList />
        </div>
      </section>
    </main>
  )
}

export default App
