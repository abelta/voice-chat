import useMicrophone from '@/hooks/useMicrophone'
import classNames from '@/lib/classNames'

const AudioBar = ({ className }: { className?: string }) => {
  const { audioLevel } = useMicrophone()

  return (
    <div className={classNames('h-2 overflow-hidden rounded-full bg-slate-800', className)}>
      <div
        className="h-full bg-gradient-to-r from-cyan-400 to-blue-500 transition-all duration-100"
        style={{ width: `${(audioLevel / 255) * 100}%` }}
      ></div>
    </div>
  )
}

export default AudioBar
