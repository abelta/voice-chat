import useModelProgress from '@/hooks/useModelProgress'
import classNames from '@/lib/classNames'

const ModelProgress = ({ className }: { className?: string }) => {
  const { loading, message, ready, errored, progress } = useModelProgress()

  return (
    <div
      className={classNames(
        'rounded-xl border border-black p-2 text-black transition-colors duration-500 ease-in-out',
        { 'bg-green-300': ready && !errored, 'bg-blue-300': loading, 'bg-red-300': errored },
        className,
      )}
    >
      <div className="flex items-center gap-3">
        {loading && (
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-blue-400 border-t-transparent"></div>
        )}
        <div className="flex-1">
          <p className="text-sm font-semibold">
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
