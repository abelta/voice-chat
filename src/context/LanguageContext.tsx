import { createContext, useCallback, useState, ReactNode } from 'react'

const LanguageContext = createContext<
  | {
      selectedLanguage: string
      setSelectedLanguage: (languageId: string) => void
      AVAILABLE_LANGUAGES: { id: string; name: string }[]
    }
  | undefined
>(undefined)

const AVAILABLE_LANGUAGES: { id: string; name: string }[] = [
  { id: 'en', name: 'English' },
  { id: 'es', name: 'Spanish' },
]

const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [selectedLanguage, _setSelectedLanguage] = useState<string>('es')

  const setSelectedLanguage = useCallback((languageId: string) => {
    if (AVAILABLE_LANGUAGES.some((lang) => lang.id === languageId)) {
      _setSelectedLanguage(languageId)
      if (window.electron?.setLanguage) {
        window.electron.setLanguage(languageId)
      }
    } else {
      console.warn(`Unsupported language id: ${languageId}`)
    }
  }, [])

  return (
    <LanguageContext.Provider
      value={{ selectedLanguage, setSelectedLanguage, AVAILABLE_LANGUAGES }}
    >
      {children}
    </LanguageContext.Provider>
  )
}

export { LanguageProvider }
export default LanguageContext
