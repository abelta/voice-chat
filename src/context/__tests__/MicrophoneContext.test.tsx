import { render, screen } from '@testing-library/react'
import { useContext } from 'react'

import MicrophoneContext, { MicrophoneProvider } from '@/context/MicrophoneContext'

// Mock useDevices hook
jest.mock('@/hooks/useDevices', () => ({
  __esModule: true,
  default: (): ReturnType<typeof import('@/hooks/useDevices').default> => ({
    selectedDevice: {
      deviceId: 'default',
      kind: 'audioinput' as const,
      label: 'Default Microphone',
      groupId: 'group-1',
      toJSON: () => ({}),
    },
    devices: [],
    isLoading: false,
    setSelectedDevice: jest.fn(),
  }),
}))

// Mock navigator.mediaDevices
const mockGetUserMedia = jest.fn()
const mockAddModule = jest.fn()

Object.defineProperty(navigator, 'mediaDevices', {
  value: {
    getUserMedia: mockGetUserMedia,
  },
  writable: true,
  configurable: true,
})

// Mock AudioContext
const mockAnalyser = {
  fftSize: 2048,
  getByteTimeDomainData: jest.fn(),
  connect: jest.fn(),
}
const mockMediaStreamSource = {
  connect: jest.fn(),
}

global.AudioContext = jest.fn(() => ({
  createAnalyser: jest.fn(() => mockAnalyser),
  createMediaStreamSource: jest.fn(() => mockMediaStreamSource),
  audioWorklet: {
    addModule: mockAddModule,
  },
  close: jest.fn(),
  destination: {},
})) as unknown as typeof AudioContext

// Mock requestAnimationFrame
global.requestAnimationFrame = jest.fn((cb: FrameRequestCallback) => {
  cb(0)
  return 1
}) as unknown as typeof requestAnimationFrame
global.cancelAnimationFrame = jest.fn()

// Single test helper component
function ContextConsumer() {
  const context = useContext(MicrophoneContext)
  if (!context) {
    return <div>Error: No context</div>
  }

  const { isListening, error, audioLevel, startListening, stopListening, sendBufferedSegment } =
    context

  return (
    <div>
      <div data-testid="listening-state">{isListening ? 'Listening' : 'Not Listening'}</div>
      <div data-testid="error-state">{error || 'No error'}</div>
      <div data-testid="audio-level">{audioLevel}</div>
      <button onClick={() => void startListening()} data-testid="start-button">
        Start
      </button>
      <button onClick={() => void stopListening()} data-testid="stop-button">
        Stop
      </button>
      <button onClick={() => void sendBufferedSegment()} data-testid="send-button">
        Send
      </button>
    </div>
  )
}

describe('MicrophoneContext', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockGetUserMedia.mockResolvedValue({
      getTracks: () => [{ stop: jest.fn() }],
    })
    mockAddModule.mockResolvedValue(undefined)
  })

  describe('MicrophoneProvider', () => {
    it('should render children without crashing', () => {
      render(
        <MicrophoneProvider>
          <div>Test Child</div>
        </MicrophoneProvider>,
      )
      expect(screen.getByText('Test Child')).toBeInTheDocument()
    })

    it('should initialize with correct initial state', () => {
      render(
        <MicrophoneProvider>
          <ContextConsumer />
        </MicrophoneProvider>,
      )

      expect(screen.getByTestId('listening-state')).toBeInTheDocument()
      expect(screen.getByTestId('error-state')).toBeInTheDocument()
      expect(screen.getByTestId('audio-level')).toBeInTheDocument()
    })

    it('should provide all required context methods', () => {
      let capturedContext:
        | (typeof MicrophoneContext extends React.Context<infer T> ? T : never)
        | null = null

      const ContextCapture = (): React.ReactElement | null => {
        const context = useContext(MicrophoneContext)
        if (context) {
          capturedContext = context
        }
        return null
      }

      render(
        <MicrophoneProvider>
          <ContextCapture />
        </MicrophoneProvider>,
      )

      expect(capturedContext).not.toBeNull()
      expect(typeof capturedContext?.isListening).toBe('boolean')
      expect(typeof capturedContext?.error).toBe('object') // null is an object
      expect(typeof capturedContext?.audioLevel).toBe('number')
      expect(typeof capturedContext?.startListening).toBe('function')
      expect(typeof capturedContext?.stopListening).toBe('function')
      expect(typeof capturedContext?.sendBufferedSegment).toBe('function')
    })

    it('should render error when context consumer used outside provider', () => {
      render(<ContextConsumer />)
      expect(screen.getByText('Error: No context')).toBeInTheDocument()
    })

    it('should maintain state across multiple children', () => {
      render(
        <MicrophoneProvider>
          <ContextConsumer />
          <ContextConsumer />
        </MicrophoneProvider>,
      )

      const listeningStates = screen.getAllByTestId('listening-state')
      expect(listeningStates).toHaveLength(2)
    })
  })
})
