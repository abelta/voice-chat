import { createContext, ReactNode, useCallback, useEffect, useState } from 'react'

interface TranscriptsContextType {
  transcripts: string[]
  addTranscript: (text: string) => void
  clearTranscripts: () => void
}

const TranscriptsContext = createContext<TranscriptsContextType | undefined>(undefined)

const TranscriptsProvider = ({ children }: { children: ReactNode }) => {
  const [transcripts, setTranscripts] = useState<string[]>([])

  const addTranscript = useCallback((text: string) => {
    setTranscripts((prev) => [...prev, text])
  }, [])

  const clearTranscripts = useCallback(() => {
    setTranscripts([])
  }, [])

  // Listen for transcripts from Python process
  useEffect(() => {
    if (window.electron?.onTranscript) {
      window.electron.onTranscript((text: string) => addTranscript(text))
    }
  }, [addTranscript])

  return (
    <TranscriptsContext.Provider value={{ transcripts, addTranscript, clearTranscripts }}>
      {children}
    </TranscriptsContext.Provider>
  )
}

export default TranscriptsContext
export { TranscriptsProvider }
