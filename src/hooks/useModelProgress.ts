import { useEffect, useState } from 'react'

type ModelStatus = 'idle' | 'loading' | 'ready' | 'error'

const useModelProgress = () => {
  const [status, setStatus] = useState<ModelStatus>('idle')
  const [message, setMessage] = useState<string>('')
  const [progress, setProgress] = useState<number | undefined>(undefined)

  useEffect(() => {
    const handler = (nextStatus: string, nextMessage: string, nextProgress?: number) => {
      if (nextStatus === 'loading' || nextStatus === 'ready' || nextStatus === 'error') {
        setStatus(nextStatus)
        setMessage(nextMessage)
        setProgress(nextProgress)
      }
    }

    // Register listener once; renderer bridge handles IPC wiring
    if (window.electron?.onModelProgress) {
      window.electron.onModelProgress(handler)
    }
  }, [])

  return {
    status,
    message,
    progress,
    loading: status === 'loading',
    ready: status === 'ready',
    errored: status === 'error',
  }
}

export default useModelProgress
