import { createContext, useEffect, useState, ReactNode, useCallback } from 'react'

interface DevicesContextType {
  devices: MediaDeviceInfo[]
  selectedDevice: MediaDeviceInfo | undefined
  setSelectedDevice: (deviceId: string) => void
  isLoading: boolean
}

const DevicesContext = createContext<DevicesContextType | undefined>(undefined)

const DevicesProvider = ({ children }: { children: ReactNode }) => {
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([])
  const [selectedDevice, _setSelectedDevice] = useState<MediaDeviceInfo | undefined>(undefined)
  const [isLoading, setIsLoading] = useState(false)

  const setSelectedDevice = (deviceId: string) => {
    const device = devices.find((d) => d.deviceId === deviceId)
    if (device) {
      _setSelectedDevice(device)
    }
  }

  const loadDevices = useCallback(async () => {
    setIsLoading(true)
    try {
      const deviceList = await navigator.mediaDevices.enumerateDevices()
      const audioInputs = deviceList.filter((d) => d.kind === 'audioinput')
      setDevices(audioInputs)
    } catch (error) {
      console.error('Failed to enumerate devices:', error)
    } finally {
      setIsLoading(false)
    }
  }, [])

  // Listen for device changes
  useEffect(() => {
    loadDevices()
    navigator.mediaDevices.addEventListener('devicechange', loadDevices)
    return () => navigator.mediaDevices.removeEventListener('devicechange', loadDevices)
  }, [loadDevices])

  // Auto-select first device if none selected
  useEffect(() => {
    if (devices.length > 0 && !selectedDevice) {
      _setSelectedDevice(devices[0])
    }
  }, [devices, selectedDevice])

  return (
    <DevicesContext.Provider value={{ devices, selectedDevice, setSelectedDevice, isLoading }}>
      {children}
    </DevicesContext.Provider>
  )
}

export { DevicesProvider }
export default DevicesContext
