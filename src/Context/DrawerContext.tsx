import { createContext, useState, ReactNode } from 'react'

interface DrawerContextType {
  isOpen: boolean
  open: () => void
  close: () => void
  toggle: () => void
}

const DrawerContext = createContext<DrawerContextType | undefined>(undefined)

const DrawerProvider = ({ children }: { children: ReactNode }) => {
  const [isOpen, setIsOpen] = useState<boolean>(true)

  const open = () => setIsOpen(true)
  const close = () => setIsOpen(false)
  const toggle = () => setIsOpen(!isOpen)

  return (
    <DrawerContext.Provider value={{ isOpen, open, close, toggle }}>
      {children}
    </DrawerContext.Provider>
  )
}

export { DrawerProvider }
export default DrawerContext
