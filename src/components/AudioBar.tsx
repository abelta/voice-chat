import useMicrophone from '@/hooks/useMicrophone'
import classNames from '@/lib/classNames'

const AudioBar = ({ className }: { className?: string }) => {
  const { audioLevel } = useMicrophone()

  return (
    <div className={classNames('h-2 overflow-hidden rounded-full bg-black', className)}>
      <div
        className="h-full bg-gradient-to-r from-green-200 to-green-500 transition-all duration-100"
        style={{ width: `${(audioLevel / 255) * 100}%` }}
      />
    </div>
  )
}

export default AudioBar
