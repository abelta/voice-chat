import { useContext } from 'react'

import DevicesContext from '@/Context/DevicesContext'

const useDevices = () => {
  const context = useContext(DevicesContext)
  if (!context) {
    throw new Error('useDevices must be used within a DevicesProvider')
  }
  return context
}

export default useDevices
