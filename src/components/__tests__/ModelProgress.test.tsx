import { render, screen } from '@testing-library/react'

import ModelProgress from '@/components/ModelProgress'
import useModelProgress from '@/hooks/useModelProgress'

jest.mock('@/hooks/useModelProgress', () => ({ __esModule: true, default: jest.fn() }))

const mockUseModelProgress = useModelProgress as jest.MockedFunction<typeof useModelProgress>

describe('ModelProgress', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('renders loading state with message, progress, spinner, and bar width', () => {
    mockUseModelProgress.mockReturnValue({
      status: 'loading',
      message: 'Downloading',
      progress: 42,
      loading: true,
      ready: false,
      errored: false,
    })

    const { container } = render(<ModelProgress />)

    expect(screen.getByText('Downloading (42%)')).toBeInTheDocument()
    const progressFill = container.querySelector('.bg-gradient-to-r') as HTMLElement
    expect(progressFill?.style.width).toBe('42%')
    expect(container.querySelector('.animate-spin')).toBeInTheDocument()
  })

  it('renders ready state', () => {
    mockUseModelProgress.mockReturnValue({
      status: 'ready',
      message: '',
      progress: undefined,
      loading: false,
      ready: true,
      errored: false,
    })

    const { container } = render(<ModelProgress />)

    expect(screen.getByText('Model ready')).toBeInTheDocument()
    expect(container.firstChild).toHaveClass('bg-green-300')
    expect(screen.queryByTestId('spinner')).not.toBeInTheDocument()
  })

  it('renders error state', () => {
    mockUseModelProgress.mockReturnValue({
      status: 'error',
      message: 'Failed to load',
      progress: undefined,
      loading: false,
      ready: false,
      errored: true,
    })

    const { container } = render(<ModelProgress />)

    expect(screen.getByText('Failed to load')).toBeInTheDocument()
    expect(container.firstChild).toHaveClass('bg-red-300')
  })

  it('applies custom className to root', () => {
    mockUseModelProgress.mockReturnValue({
      status: 'ready',
      message: '',
      progress: undefined,
      loading: false,
      ready: true,
      errored: false,
    })

    const { container } = render(<ModelProgress className="custom-class" />)

    expect(container.firstChild).toHaveClass('custom-class')
  })
})
