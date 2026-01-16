import './index.css'
import { createRoot } from 'react-dom/client'

import App from './App'
import { DevicesProvider } from './Context/DevicesContext'
import { MicrophoneProvider } from './Context/MicrophoneContext'

const container = document.getElementById('root')
if (container) {
  const root = createRoot(container)
  root.render(
    <DevicesProvider>
      <MicrophoneProvider>
        <App />
      </MicrophoneProvider>
    </DevicesProvider>,
  )
}
