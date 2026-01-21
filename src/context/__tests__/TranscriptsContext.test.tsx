import '@testing-library/jest-dom'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useContext } from 'react'

import TranscriptsContext, { TranscriptsProvider } from '@/context/TranscriptsContext'

// Mock window.electron
Object.defineProperty(window, 'electron', {
  value: {
    onTranscript: jest.fn(),
  },
  writable: true,
  configurable: true,
})

// Test helper component
function ContextConsumer() {
  const context = useContext(TranscriptsContext)
  if (!context) {
    return <div>Error: No context</div>
  }

  const { transcripts, addTranscript, clearTranscripts } = context

  return (
    <div>
      <div data-testid="transcripts-count">{transcripts.length}</div>
      <div data-testid="transcripts-list">{transcripts.join('|')}</div>
      <button onClick={() => addTranscript('test transcript')} data-testid="add-button">
        Add
      </button>
      <button onClick={() => clearTranscripts()} data-testid="clear-button">
        Clear
      </button>
    </div>
  )
}

describe('TranscriptsContext', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('TranscriptsProvider', () => {
    it('renders children', () => {
      render(
        <TranscriptsProvider>
          <div>Test Child</div>
        </TranscriptsProvider>,
      )
      expect(screen.getByText('Test Child')).toBeInTheDocument()
    })

    it('initializes with empty transcripts array', () => {
      render(
        <TranscriptsProvider>
          <ContextConsumer />
        </TranscriptsProvider>,
      )

      expect(screen.getByTestId('transcripts-count')).toHaveTextContent('0')
      expect(screen.getByTestId('transcripts-list')).toHaveTextContent('')
    })

    it('provides context with required methods', () => {
      let capturedContext:
        | (typeof TranscriptsContext extends React.Context<infer T> ? T : never)
        | null = null

      const ContextCapture = (): React.ReactElement | null => {
        const context = useContext(TranscriptsContext)
        if (context) {
          capturedContext = context
        }
        return null
      }

      render(
        <TranscriptsProvider>
          <ContextCapture />
        </TranscriptsProvider>,
      )

      expect(capturedContext).not.toBeNull()
      expect(Array.isArray(capturedContext?.transcripts)).toBe(true)
      expect(typeof capturedContext?.addTranscript).toBe('function')
      expect(typeof capturedContext?.clearTranscripts).toBe('function')
    })

    it('adds transcript when addTranscript is called', async () => {
      const user = userEvent.setup()
      render(
        <TranscriptsProvider>
          <ContextConsumer />
        </TranscriptsProvider>,
      )

      const addButton = screen.getByTestId('add-button')
      await user.click(addButton)

      await waitFor(() => {
        expect(screen.getByTestId('transcripts-count')).toHaveTextContent('1')
      })
    })

    it('adds multiple transcripts in order', async () => {
      const user = userEvent.setup()
      render(
        <TranscriptsProvider>
          <ContextConsumer />
        </TranscriptsProvider>,
      )

      const addButton = screen.getByTestId('add-button')
      await user.click(addButton)
      await user.click(addButton)
      await user.click(addButton)

      await waitFor(() => {
        expect(screen.getByTestId('transcripts-count')).toHaveTextContent('3')
      })
    })

    it('clears all transcripts when clearTranscripts is called', async () => {
      const user = userEvent.setup()
      render(
        <TranscriptsProvider>
          <ContextConsumer />
        </TranscriptsProvider>,
      )

      const addButton = screen.getByTestId('add-button')
      await user.click(addButton)
      await user.click(addButton)

      await waitFor(() => {
        expect(screen.getByTestId('transcripts-count')).toHaveTextContent('2')
      })

      const clearButton = screen.getByTestId('clear-button')
      await user.click(clearButton)

      await waitFor(() => {
        expect(screen.getByTestId('transcripts-count')).toHaveTextContent('0')
      })
    })

    it('registers electron transcript listener on mount', () => {
      const mockOnTranscript = jest.fn()
      ;(window.electron as any).onTranscript = mockOnTranscript

      render(
        <TranscriptsProvider>
          <div>Test</div>
        </TranscriptsProvider>,
      )

      expect(mockOnTranscript).toHaveBeenCalledWith(expect.any(Function))
    })

    it('renders error when context consumer used outside provider', () => {
      render(<ContextConsumer />)
      expect(screen.getByText('Error: No context')).toBeInTheDocument()
    })

    it('should share state across multiple children', async () => {
      const user = userEvent.setup()
      render(
        <TranscriptsProvider>
          <ContextConsumer />
          <ContextConsumer />
        </TranscriptsProvider>,
      )

      const addButtons = screen.getAllByTestId('add-button')
      expect(addButtons).toHaveLength(2)

      // Click first button to add transcript
      await user.click(addButtons[0])

      await waitFor(() => {
        const transcriptsCounts = screen.getAllByTestId('transcripts-count')
        expect(transcriptsCounts).toHaveLength(2)
        // Both children should show the same count
        transcriptsCounts.forEach((el) => {
          expect(el).toHaveTextContent('1')
        })
      })
    })
  })
})
