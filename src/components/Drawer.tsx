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
  const { isListening, error } = useMicrophone()
  const { ready } = useModelProgress()
  const { isOpen, close, toggle } = useDrawer()

  // Close when model is ready and no error.
  useEffect(() => {
    if (ready && !error && isOpen) {
      const timeout = setTimeout(() => {
        close()
      }, 1000)

      return () => clearTimeout(timeout)
    }
  }, [ready, error, close])

  return (
    <div
      className={classNames(
        'fixed left-0 top-0 h-full w-full bg-white p-6 pr-10 shadow-lg transition-transform duration-500 ease-in-out',
        { 'translate-x-0': isOpen, '-translate-x-[calc(100%-1rem)]': !isOpen },
      )}
    >
      <p className="my-4 text-lg font-semibold text-black">Settings</p>

      <ModelProgress className="mb-4" />
      <LanguageSelector className="mb-4" />
      <DeviceSelector className="mb-4" />

      <AudioBar className="mb-2" />
      <p className="text-xs text-slate-400">{isListening ? 'Listening (auto)' : 'Not listening'}</p>
      {error && <p className="mt-2 text-xs text-red-400">{error}</p>}

      <button
        className="absolute right-0 top-0 h-full w-4 bg-black"
        onClick={() => {
          if (ready && !error) {
            toggle()
          }
        }}
        aria-label="Close Settings"
      />
    </div>
  )
}

export default Drawer
