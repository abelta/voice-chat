import './index.css'
import { createRoot } from 'react-dom/client'

import App from './App'
import { DevicesProvider } from './Context/DevicesContext'
import { DrawerProvider } from './Context/DrawerContext'
import { LanguageProvider } from './Context/LanguageContext'
import { MicrophoneProvider } from './Context/MicrophoneContext'
import { TranscriptsProvider } from './Context/TranscriptsContext'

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
