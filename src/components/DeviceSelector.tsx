import useDevices from '@/hooks/useDevices'
import classNames from '@/lib/classNames'

const DeviceSelector = ({
  className,
  onChange,
}: {
  className?: string
  onChange?: (value: string) => void
}) => {
  const { devices, selectedDevice, setSelectedDevice } = useDevices()

  const handleChange = (deviceId: string) => {
    setSelectedDevice(deviceId)
    if (onChange) {
      onChange(deviceId)
    }
  }

  return (
    <div className={classNames(className)}>
      <label htmlFor="mic-device" className="mb-1.5 block text-xs text-black">
        Input Device
      </label>
      <select
        value={selectedDevice?.deviceId || undefined}
        onChange={(e) => handleChange(e.target.value)}
        className="w-full rounded-lg border border-black bg-white px-3 py-2 text-sm text-black focus:ring-1"
      >
        {devices.map((device) => (
          <option key={device.deviceId} value={device.deviceId}>
            {device.label}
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
