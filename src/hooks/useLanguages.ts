import { useContext } from 'react'

import LanguageContext from '@/Context/LanguageContext'

const useLanguages = () => {
  const context = useContext(LanguageContext)
  if (!context) {
    throw new Error('useLanguages must be used within a LanguageProvider')
  }
  return context
}

export default useLanguages
