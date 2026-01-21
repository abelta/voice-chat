import { fireEvent, render, screen } from '@testing-library/react'

import TranscriptsList from '@/components/TranscriptsList'
import useTranscripts from '@/hooks/useTranscripts'

jest.mock('@/hooks/useTranscripts', () => ({ __esModule: true, default: jest.fn() }))

const mockUseTranscripts = useTranscripts as jest.MockedFunction<typeof useTranscripts>

const baseContext = {
  transcripts: ['Hello world', 'Second line'],
  addTranscript: jest.fn(),
  clearTranscripts: jest.fn(),
}

describe('TranscriptsList', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockUseTranscripts.mockReturnValue(baseContext)
  })

  it('renders title, transcripts, and clear button when transcripts exist', () => {
    render(<TranscriptsList />)

    expect(screen.getByText('Transcriptions')).toBeInTheDocument()
    expect(screen.getByText('Hello world')).toBeInTheDocument()
    expect(screen.getByText('Second line')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Clear' })).toBeInTheDocument()
  })

  it('calls clearTranscripts when Clear is clicked', () => {
    render(<TranscriptsList />)

    fireEvent.click(screen.getByRole('button', { name: 'Clear' }))
    expect(baseContext.clearTranscripts).toHaveBeenCalledTimes(1)
  })

  it('returns null when there are no transcripts', () => {
    mockUseTranscripts.mockReturnValue({ ...baseContext, transcripts: [] })

    const { container } = render(<TranscriptsList />)
    expect(container.firstChild).toBeNull()
  })
})
