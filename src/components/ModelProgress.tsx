import useModelProgress from '@/hooks/useModelProgress'
import classNames from '@/lib/classNames'

const ModelProgress = ({ className }: { className?: string }) => {
  const { loading, message, ready, errored, progress } = useModelProgress()

  return (
    <div
      className={classNames(
        'rounded-xl border border-blue-700 bg-blue-900/40 p-6 shadow-lg',
        className,
      )}
    >
      <div className="flex items-center gap-3">
        {loading && (
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-blue-400 border-t-transparent"></div>
        )}
        <div className="flex-1">
          <p className="text-sm font-semibold text-blue-200">
            {loading && (
              <>
                {message}
                {progress !== undefined ? ` (${progress}%)` : ''}
              </>
            )}
            {ready && 'Model ready'}
            {errored && message}
          </p>

          {loading && (
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-700">
              <div
                className="h-full bg-gradient-to-r from-blue-400 to-cyan-400 transition-all duration-200"
                style={{ width: `${progress ?? 100}%` }}
              ></div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default ModelProgress
