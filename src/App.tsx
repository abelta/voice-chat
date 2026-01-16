import { useState } from 'react'

import AudioBar from '@/components/AudioBar'
import DeviceSelector from '@/components/DeviceSelector'
import LanguageSelector from '@/components/LanguageSelector'
import ModelProgress from '@/components/ModelProgress'
import Panel from '@/components/Panel'
import TranscriptsList from '@/components/TranscriptsList'
import useMicrophone from '@/hooks/useMicrophone'

const App = () => {
  const { isListening, error, selectedDeviceId, setSelectedDeviceId } = useMicrophone()

  const [selectedLanguage, setSelectedLanguage] = useState<string>('es')

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <section className="mx-auto flex max-w-3xl flex-col gap-4 px-6 py-12">
        <header className="flex items-center gap-3">
          <h1 className="text-2xl font-bold">Voice Chat</h1>
        </header>

        <ModelProgress className="mb-4" />

        <Panel>
          <p className="mb-4 text-sm font-semibold text-slate-200">Settings</p>
          <LanguageSelector
            className="mb-4"
            selectedLanguage={selectedLanguage}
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
        </Panel>
        <Panel>
          <TranscriptsList />
        </Panel>
      </section>
    </main>
  )
}

export default App
