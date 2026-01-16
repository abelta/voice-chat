import { useContext } from 'react'

import TranscriptsContext from '@/Context/TranscriptsContext'

const useTranscripts = () => {
  const context = useContext(TranscriptsContext)
  if (!context) {
    throw new Error('useTranscripts must be used within a TranscriptsProvider')
  }
  return context
}

export default useTranscripts
