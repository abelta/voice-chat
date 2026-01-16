import { useContext } from 'react'

import MicrophoneContext from '@/Context/MicrophoneContext'

const useMicrophone = () => {
  const context = useContext(MicrophoneContext)
  if (!context) {
    throw new Error('useMicrophone must be used within a MicrophoneProvider')
  }
  return context
}

export default useMicrophone
