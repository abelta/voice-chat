import './index.css'
import { createRoot } from 'react-dom/client'

import App from './App'
import { DevicesProvider } from './context/DevicesContext'
import { DrawerProvider } from './context/DrawerContext'
import { LanguageProvider } from './context/LanguageContext'
import { MicrophoneProvider } from './context/MicrophoneContext'
import { TranscriptsProvider } from './context/TranscriptsContext'

const container = document.getElementById('root')
if (container) {
  const root = createRoot(container)
  root.render(
    <DevicesProvider>
      <MicrophoneProvider>
        <TranscriptsProvider>
          <LanguageProvider>
            <DrawerProvider>
              <App />
            </DrawerProvider>
          </LanguageProvider>
        </TranscriptsProvider>
      </MicrophoneProvider>
    </DevicesProvider>,
  )
}
