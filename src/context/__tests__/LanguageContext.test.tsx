import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useContext } from 'react'

import LanguageContext, { LanguageProvider } from '@/context/LanguageContext'

// Single test helper component
const ContextConsumer = () => {
  const context = useContext(LanguageContext)
  if (!context) {
    return <div>Error: No context</div>
  }

  const { selectedLanguage, setSelectedLanguage, AVAILABLE_LANGUAGES } = context

  return (
    <div>
      <div data-testid="selected-language">{selectedLanguage}</div>
      <div data-testid="available-languages-count">{AVAILABLE_LANGUAGES.length}</div>
      {AVAILABLE_LANGUAGES.map((lang) => (
        <button
          key={lang.id}
          onClick={() => setSelectedLanguage(lang.id)}
          data-testid={`language-button-${lang.id}`}
        >
          {lang.name}
        </button>
      ))}
      <button
        onClick={() => setSelectedLanguage('invalid-id')}
        data-testid="invalid-language-button"
      >
        Invalid Language
      </button>
    </div>
  )
}

describe('LanguageContext', () => {
  describe('LanguageProvider', () => {
    it('renders children', () => {
      render(
        <LanguageProvider>
          <div>Test Child</div>
        </LanguageProvider>,
      )
      expect(screen.getByText('Test Child')).toBeInTheDocument()
    })

    it('initializes with Spanish as default language', () => {
      render(
        <LanguageProvider>
          <ContextConsumer />
        </LanguageProvider>,
      )
      expect(screen.getByTestId('selected-language')).toHaveTextContent('es')
    })

    it('provides available languages', () => {
      render(
        <LanguageProvider>
          <ContextConsumer />
        </LanguageProvider>,
      )
      expect(screen.getByTestId('available-languages-count')).toHaveTextContent('2')
      expect(screen.getByTestId('language-button-en')).toBeInTheDocument()
      expect(screen.getByTestId('language-button-es')).toBeInTheDocument()
    })

    it('changes language when setSelectedLanguage is called with valid id', async () => {
      const user = userEvent.setup()
      render(
        <LanguageProvider>
          <ContextConsumer />
        </LanguageProvider>,
      )

      expect(screen.getByTestId('selected-language')).toHaveTextContent('es')

      await user.click(screen.getByTestId('language-button-en'))
      expect(screen.getByTestId('selected-language')).toHaveTextContent('en')
    })

    it('changes language when setSelectedLanguage is called with invalid id', async () => {
      const user = userEvent.setup()
      const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {
        // Mocked to suppress warning output during test
      })

      render(
        <LanguageProvider>
          <ContextConsumer />
        </LanguageProvider>,
      )

      expect(screen.getByTestId('selected-language')).toHaveTextContent('es')

      await user.click(screen.getByTestId('invalid-language-button'))
      expect(screen.getByTestId('selected-language')).toHaveTextContent('es')
      expect(consoleWarnSpy).toHaveBeenCalledWith('Unsupported language id: invalid-id')

      consoleWarnSpy.mockRestore()
    })

    it('maintains state across multiple children', () => {
      render(
        <LanguageProvider>
          <ContextConsumer />
          <ContextConsumer />
        </LanguageProvider>,
      )

      const languages = screen.getAllByTestId('selected-language')
      expect(languages).toHaveLength(2)
      expect(languages[0]).toHaveTextContent('es')
      expect(languages[1]).toHaveTextContent('es')
    })

    it('renders error when context consumer used outside provider', () => {
      render(<ContextConsumer />)
      expect(screen.getByText('Error: No context')).toBeInTheDocument()
    })
  })
})
