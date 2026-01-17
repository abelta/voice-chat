import { ReactNode } from 'react'

import useTranscripts from '@/hooks/useTranscripts'

const TranscriptItem = ({ children }: { children: ReactNode }) => {
  return <div className="rounded-lg px-3 py-2 text-sm text-black">{children}</div>
}

const TranscriptsList = () => {
  const { transcripts, clearTranscripts } = useTranscripts()

  if (transcripts.length === 0) return null

  return (
    <>
      <div className="flex items-center justify-between">
        <p className="text-lg font-semibold text-black">Transcriptions</p>
        <button
          onClick={() => clearTranscripts()}
          className="text-m text-black hover:text-black/50 transition-colors"
        >
          Clear
        </button>
      </div>
      <div className="space-y-2 max-h-96 overflow-y-auto">
        {transcripts.map((text, i) => (
          <TranscriptItem key={i}>{text}</TranscriptItem>
        ))}
      </div>
    </>
  )
}

export default TranscriptsList
