import Drawer, { DrawerButton } from '@/components/Drawer'
import Panel from '@/components/Panel'
import TranscriptsList from '@/components/TranscriptsList'

const App = () => {
  return (
    <main className="min-h-screen bg-white text-black">
      <Drawer />
      <DrawerButton className="fixed top-4 right-4" />
      <section className="mx-auto flex max-w-3xl flex-col gap-4 px-6 py-12">
        <header className="flex items-center gap-3">
          <h1 className="text-2xl font-bold">Voice Chat</h1>
        </header>

        <Panel>
          <TranscriptsList />
        </Panel>
      </section>
    </main>
  )
}

export default App
