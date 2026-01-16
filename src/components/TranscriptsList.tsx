import useTranscripts from '@/hooks/useTranscripts'

const TranscriptsList = () => {
  const { transcripts, clearTranscripts } = useTranscripts()

  if (transcripts.length === 0) return null

  return (
    <>
      <div className="mb-3 flex items-center justify-between">
        <p className="text-sm font-semibold text-slate-200">Transcriptions</p>
        <button
          onClick={() => clearTranscripts()}
          className="text-xs text-slate-400 hover:text-slate-200 transition-colors"
        >
          Clear
        </button>
      </div>
      <div className="space-y-2 max-h-96 overflow-y-auto">
        {transcripts.map((text, idx) => (
          <div key={idx} className="rounded-lg bg-slate-800/50 px-3 py-2 text-sm text-slate-200">
            {text}
          </div>
        ))}
      </div>
    </>
  )
}

export default TranscriptsList
