import { Settings } from 'lucide-react'
import { useState, useEffect } from 'react'

import AudioBar from '@/components/AudioBar'
import DeviceSelector from '@/components/DeviceSelector'
import LanguageSelector from '@/components/LanguageSelector'
import ModelProgress from '@/components/ModelProgress'
import useDrawer from '@/hooks/useDrawer'
import useMicrophone from '@/hooks/useMicrophone'
import useModelProgress from '@/hooks/useModelProgress'
import classNames from '@/lib/classNames'

const Drawer = () => {
  const { isListening, error, selectedDeviceId, setSelectedDeviceId } = useMicrophone()
  const [selectedLanguage, setSelectedLanguage] = useState<string>('es')
  const { ready: modelReady } = useModelProgress()
  const { isOpen, close } = useDrawer()

  // Close when model is ready and no error.
  useEffect(() => {
    if (modelReady && !error && isOpen) {
      const timeout = setTimeout(() => {
        close()
      }, 1000)

      return () => clearTimeout(timeout)
    }
  }, [modelReady, error, close])

  return (
    <section
      className={classNames(
        'fixed left-0 top-0 h-full w-full bg-yellow-100 p-6 shadow-lg transition-transform duration-500 ease-in-out',
        { 'translate-x-0': isOpen, '-translate-x-full': !isOpen },
      )}
    >
      <p className="my-4 text-lg font-semibold text-black">Settings</p>

      <ModelProgress className="mb-4" />
      <LanguageSelector
        className="mb-4"
        selectedLanguage={selectedLanguage}
        onChange={setSelectedLanguage}
      />
      <DeviceSelector className="mb-4" value={selectedDeviceId} onChange={setSelectedDeviceId} />

      <AudioBar className="mb-2" />
      <p className="text-xs text-slate-400">{isListening ? 'Listening (auto)' : 'Not listening'}</p>
      {error && <p className="mt-2 text-xs text-red-400">{error}</p>}
    </section>
  )
}

const DrawerButton = ({ className }: { className?: string }) => {
  const { toggle, isOpen } = useDrawer()

  return (
    <button
      onClick={toggle}
      className={classNames(
        'text-black transition-transform duration-500 ease-in-out ',
        { 'rotate-180': isOpen },
        className,
      )}
      aria-label="Settings"
    >
      <Settings size={24} />
    </button>
  )
}

export { DrawerButton }
export default Drawer
