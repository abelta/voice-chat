import { createContext, useEffect, useState, ReactNode, useCallback } from 'react'

interface DevicesContextType {
  devices: MediaDeviceInfo[]
  selectedDeviceId: string
  setSelectedDeviceId: (deviceId: string) => void
  isLoading: boolean
}

const DevicesContext = createContext<DevicesContextType | undefined>(undefined)

const DevicesProvider = ({ children }: { children: ReactNode }) => {
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([])
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('auto')
  const [isLoading, setIsLoading] = useState(true)

  const loadDevices = useCallback(async () => {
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

  useEffect(() => {
    loadDevices()
    // Listen for device changes
    navigator.mediaDevices.addEventListener('devicechange', loadDevices)
    return () => navigator.mediaDevices.removeEventListener('devicechange', loadDevices)
  }, [loadDevices])

  return (
    <DevicesContext.Provider value={{ devices, selectedDeviceId, setSelectedDeviceId, isLoading }}>
      {children}
    </DevicesContext.Provider>
  )
}

export { DevicesProvider }
export default DevicesContext
