import useDevices from '@/hooks/useDevices'
import classNames from '@/lib/classNames'

const DeviceSelector = ({
  className,
  value,
  onChange,
}: {
  className?: string
  value: string
  onChange: (value: string) => void
}) => {
  const { devices } = useDevices()

  const isBluetooth = (device: MediaDeviceInfo) => {
    const label = device.label.toLowerCase()
    return label.includes('bluetooth') || label.includes('headset')
  }

  return (
    <div className={classNames(className)}>
      <label htmlFor="mic-device" className="mb-1.5 block text-xs text-slate-400">
        Input Device
      </label>
      <select
        id="mic-device"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-slate-200 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
      >
        <option value="auto">🎯 Auto (Avoid Bluetooth)</option>
        {devices.map((device) => (
          <option key={device.deviceId} value={device.deviceId}>
            {isBluetooth(device) ? '🎧 ' : '🎤 '}
            {device.label || `Microphone ${device.deviceId.slice(0, 8)}`}
          </option>
        ))}
      </select>
      <p className="mt-1.5 text-xs text-slate-500">
        ⚠️ Bluetooth mics degrade all system audio quality
      </p>
    </div>
  )
}

export default DeviceSelector
