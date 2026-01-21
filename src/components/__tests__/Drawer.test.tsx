import { fireEvent, render, screen } from '@testing-library/react'

import Drawer from '@/components/Drawer'
import useDrawer from '@/hooks/useDrawer'
import useMicrophone from '@/hooks/useMicrophone'
import useModelProgress from '@/hooks/useModelProgress'

jest.mock('@/components/ModelProgress', () => () => <div data-testid="model-progress" />)
jest.mock('@/components/LanguageSelector', () => () => <div data-testid="language-selector" />)
jest.mock('@/components/DeviceSelector', () => () => <div data-testid="device-selector" />)
jest.mock('@/components/AudioBar', () => () => <div data-testid="audio-bar" />)

jest.mock('@/hooks/useDrawer', () => ({ __esModule: true, default: jest.fn() }))
jest.mock('@/hooks/useMicrophone', () => ({ __esModule: true, default: jest.fn() }))
jest.mock('@/hooks/useModelProgress', () => ({ __esModule: true, default: jest.fn() }))

const mockUseDrawer = useDrawer as jest.MockedFunction<typeof useDrawer>
const mockUseMicrophone = useMicrophone as jest.MockedFunction<typeof useMicrophone>
const mockUseModelProgress = useModelProgress as jest.MockedFunction<typeof useModelProgress>

describe('Drawer', () => {
  beforeEach(() => {
    jest.clearAllMocks()

    mockUseDrawer.mockReturnValue({
      isOpen: true,
      open: jest.fn(),
      close: jest.fn(),
      toggle: jest.fn(),
    })

    mockUseMicrophone.mockReturnValue({
      isListening: false,
      error: null,
      audioLevel: 0,
      startListening: jest.fn().mockResolvedValue(undefined),
      stopListening: jest.fn().mockResolvedValue(undefined),
      sendBufferedSegment: jest.fn().mockResolvedValue(undefined),
    })

    mockUseModelProgress.mockReturnValue({
      status: 'idle',
      message: '',
      progress: undefined,
      loading: false,
      ready: false,
      errored: false,
    })
  })

  it('renders settings content and child components', () => {
    render(<Drawer />)

    expect(screen.getByText('Settings')).toBeInTheDocument()
    expect(screen.getByTestId('model-progress')).toBeInTheDocument()
    expect(screen.getByTestId('language-selector')).toBeInTheDocument()
    expect(screen.getByTestId('device-selector')).toBeInTheDocument()
    expect(screen.getByTestId('audio-bar')).toBeInTheDocument()
  })

  it('shows listening status based on microphone state', () => {
    mockUseMicrophone.mockReturnValueOnce({
      isListening: true,
      error: null,
      audioLevel: 0,
      startListening: jest.fn().mockResolvedValue(undefined),
      stopListening: jest.fn().mockResolvedValue(undefined),
      sendBufferedSegment: jest.fn().mockResolvedValue(undefined),
    })
    render(<Drawer />)

    expect(screen.getByText('Listening (auto)')).toBeInTheDocument()
  })

  it('shows error message when microphone has an error', () => {
    mockUseMicrophone.mockReturnValueOnce({
      isListening: false,
      error: 'Mic error',
      audioLevel: 0,
      startListening: jest.fn().mockResolvedValue(undefined),
      stopListening: jest.fn().mockResolvedValue(undefined),
      sendBufferedSegment: jest.fn().mockResolvedValue(undefined),
    })
    render(<Drawer />)

    expect(screen.getByText('Mic error')).toBeInTheDocument()
  })

  it('toggles when the close button is clicked and ready without error', () => {
    const toggle = jest.fn()
    mockUseDrawer.mockReturnValue({ isOpen: true, open: jest.fn(), close: jest.fn(), toggle })
    mockUseModelProgress.mockReturnValue({
      status: 'ready',
      message: '',
      progress: undefined,
      loading: false,
      ready: true,
      errored: false,
    })
    mockUseMicrophone.mockReturnValue({
      isListening: false,
      error: null,
      audioLevel: 0,
      startListening: jest.fn().mockResolvedValue(undefined),
      stopListening: jest.fn().mockResolvedValue(undefined),
      sendBufferedSegment: jest.fn().mockResolvedValue(undefined),
    })

    render(<Drawer />)

    fireEvent.click(screen.getByLabelText('Close Settings'))
    expect(toggle).toHaveBeenCalledTimes(1)
  })

  it('does not toggle when not ready or when there is an error', () => {
    const toggle = jest.fn()

    // Not ready
    mockUseDrawer.mockReturnValue({ isOpen: true, open: jest.fn(), close: jest.fn(), toggle })
    mockUseModelProgress.mockReturnValue({
      status: 'loading',
      message: '',
      progress: undefined,
      loading: true,
      ready: false,
      errored: false,
    })
    mockUseMicrophone.mockReturnValue({
      isListening: false,
      error: null,
      audioLevel: 0,
      startListening: jest.fn().mockResolvedValue(undefined),
      stopListening: jest.fn().mockResolvedValue(undefined),
      sendBufferedSegment: jest.fn().mockResolvedValue(undefined),
    })
    const { unmount } = render(<Drawer />)
    fireEvent.click(screen.getByLabelText('Close Settings'))
    expect(toggle).not.toHaveBeenCalled()

    unmount()

    // Has error
    mockUseModelProgress.mockReturnValue({
      status: 'ready',
      message: '',
      progress: undefined,
      loading: false,
      ready: true,
      errored: false,
    })
    mockUseMicrophone.mockReturnValue({
      isListening: false,
      error: 'failure',
      audioLevel: 0,
      startListening: jest.fn().mockResolvedValue(undefined),
      stopListening: jest.fn().mockResolvedValue(undefined),
      sendBufferedSegment: jest.fn().mockResolvedValue(undefined),
    })
    render(<Drawer />)
    fireEvent.click(screen.getByLabelText('Close Settings'))
    expect(toggle).not.toHaveBeenCalled()
  })

  it('auto-closes after the model is ready and no error', () => {
    jest.useFakeTimers()
    const close = jest.fn()
    mockUseDrawer.mockReturnValue({ isOpen: true, open: jest.fn(), close, toggle: jest.fn() })
    mockUseModelProgress.mockReturnValue({
      status: 'ready',
      message: '',
      progress: undefined,
      loading: false,
      ready: true,
      errored: false,
    })
    mockUseMicrophone.mockReturnValue({
      isListening: false,
      error: null,
      audioLevel: 0,
      startListening: jest.fn().mockResolvedValue(undefined),
      stopListening: jest.fn().mockResolvedValue(undefined),
      sendBufferedSegment: jest.fn().mockResolvedValue(undefined),
    })

    render(<Drawer />)

    expect(close).not.toHaveBeenCalled()
    jest.advanceTimersByTime(1000)
    expect(close).toHaveBeenCalledTimes(1)

    jest.useRealTimers()
  })

  it('applies open and closed transform classes based on isOpen', () => {
    const { container: openContainer } = render(<Drawer />)
    expect(openContainer.firstChild).toHaveClass('translate-x-0')

    mockUseDrawer.mockReturnValue({
      isOpen: false,
      open: jest.fn(),
      close: jest.fn(),
      toggle: jest.fn(),
    })
    const { container: closedContainer } = render(<Drawer />)
    expect(closedContainer.firstChild).toHaveClass('-translate-x-[calc(100%-1rem)]')
  })
})
