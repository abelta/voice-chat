import { fireEvent, render, screen } from '@testing-library/react'

import LanguageSelector from '@/components/LanguageSelector'
import useLanguages from '@/hooks/useLanguages'

jest.mock('@/hooks/useLanguages', () => ({ __esModule: true, default: jest.fn() }))

const mockUseLanguages = useLanguages as jest.MockedFunction<typeof useLanguages>

const mockLanguages = [
  { id: 'en', name: 'English' },
  { id: 'es', name: 'Spanish' },
]

const mockSetSelectedLanguage = jest.fn()

describe('LanguageSelector', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockUseLanguages.mockReturnValue({
      AVAILABLE_LANGUAGES: mockLanguages,
      selectedLanguage: 'en',
      setSelectedLanguage: mockSetSelectedLanguage,
    })
  })

  it('renders available languages and selects current value', () => {
    render(<LanguageSelector />)

    const options = screen.getAllByRole('option')
    expect(options).toHaveLength(mockLanguages.length)
    expect(options[0]).toHaveTextContent('English')
    expect(options[1]).toHaveTextContent('Spanish')

    const select = screen.getByRole('combobox') as HTMLSelectElement
    expect(select.value).toBe('en')
  })

  it('calls setSelectedLanguage and onChange when selection changes', () => {
    const handleChange = jest.fn()
    render(<LanguageSelector onChange={handleChange} />)

    const select = screen.getByRole('combobox')
    fireEvent.change(select, { target: { value: 'es' } })

    expect(mockSetSelectedLanguage).toHaveBeenCalledWith('es')
    expect(handleChange).toHaveBeenCalledWith('es')
  })

  it('applies optional className to container', () => {
    const { container } = render(<LanguageSelector className="custom-class" />)

    expect(container.firstChild).toHaveClass('custom-class')
  })
})
