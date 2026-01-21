import '@testing-library/jest-dom'
import { renderHook } from '@testing-library/react'

import { LanguageProvider } from '@/context/LanguageContext'
import useLanguages from '@/hooks/useLanguages'

describe('useLanguages', () => {
  it('returns context values when used within LanguageProvider', () => {
    const { result } = renderHook(() => useLanguages(), {
      wrapper: LanguageProvider,
    })

    expect(result.current).toHaveProperty('selectedLanguage')
    expect(result.current).toHaveProperty('setSelectedLanguage')
    expect(result.current).toHaveProperty('AVAILABLE_LANGUAGES')
    expect(typeof result.current.setSelectedLanguage).toBe('function')
    expect(Array.isArray(result.current.AVAILABLE_LANGUAGES)).toBe(true)
  })

  it('throws error when used outside LanguageProvider', () => {
    expect(() => {
      renderHook(() => useLanguages())
    }).toThrow('useLanguages must be used within a LanguageProvider')
  })
})
