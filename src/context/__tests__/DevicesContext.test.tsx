import { render, screen, waitFor, act } from '@testing-library/react'
import { useContext } from 'react'

import DevicesContext, { DevicesProvider } from '@/context/DevicesContext'

// Mock navigator.mediaDevices
const mockEnumerateDevices = jest.fn()
const mockAddEventListener = jest.fn()
const mockRemoveEventListener = jest.fn()

Object.defineProperty(navigator, 'mediaDevices', {
  value: {
    enumerateDevices: mockEnumerateDevices,
    addEventListener: mockAddEventListener,
    removeEventListener: mockRemoveEventListener,
  },
  writable: true,
  configurable: true,
})

// Mock device data
const mockAudioInput1: MediaDeviceInfo = {
  deviceId: 'device-1',
  kind: 'audioinput' as const,
  label: 'Built-in Microphone',
  groupId: 'group-1',
  toJSON: () => ({}),
}

const mockAudioInput2: MediaDeviceInfo = {
  deviceId: 'device-2',
  kind: 'audioinput' as const,
  label: 'USB Microphone',
  groupId: 'group-2',
  toJSON: () => ({}),
}

const mockVideoInput: MediaDeviceInfo = {
  deviceId: 'video-1',
  kind: 'videoinput' as const,
  label: 'Built-in Camera',
  groupId: 'group-1',
  toJSON: () => ({}),
}

const ContextConsumer = () => {
  const context = useContext(DevicesContext)
  if (!context) {
    return <div>Error: No context</div>
  }

  const { devices, selectedDevice, isLoading } = context

  return (
    <div>
      <div data-testid="loading-state">{isLoading ? 'Loading...' : 'Loading complete'}</div>
      <div data-testid="device-count">{devices.length}</div>
      {devices.length === 0 && <div>No devices available</div>}
      {devices.map((device: MediaDeviceInfo) => (
        <div key={device.deviceId} data-testid={`device-${device.deviceId}`}>
          {device.label}
        </div>
      ))}
      {selectedDevice && <div data-testid="selected-device">Selected: {selectedDevice.label}</div>}
    </div>
  )
}

describe('DevicesContext', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    // Set default mock implementation to avoid undefined errors
    mockEnumerateDevices.mockResolvedValue([])
  })

  describe('DevicesProvider', () => {
    it('renders children', async () => {
      render(
        <DevicesProvider>
          <div>Test Child</div>
        </DevicesProvider>,
      )
      expect(screen.getByText('Test Child')).toBeInTheDocument()

      // Wait for async device enumeration to complete
      await waitFor(() => {
        expect(mockEnumerateDevices).toHaveBeenCalled()
      })
    })

    it('loads audio input devices on mount', async () => {
      mockEnumerateDevices.mockResolvedValue([mockAudioInput1, mockAudioInput2, mockVideoInput])

      render(
        <DevicesProvider>
          <ContextConsumer />
        </DevicesProvider>,
      )

      await waitFor(() => {
        expect(mockEnumerateDevices).toHaveBeenCalled()
      })

      await waitFor(() => {
        expect(screen.getByText(/Built-in Microphone/)).toBeInTheDocument()
        expect(screen.getByText(/USB Microphone/)).toBeInTheDocument()
      })

      // Should not include video devices
      expect(screen.queryByText(/Built-in Camera/)).not.toBeInTheDocument()
      expect(screen.getByTestId('device-count')).toHaveTextContent('2')
    })

    it('filters only audioinput devices', async () => {
      mockEnumerateDevices.mockResolvedValue([mockAudioInput1, mockVideoInput])

      render(
        <DevicesProvider>
          <ContextConsumer />
        </DevicesProvider>,
      )

      await waitFor(() => {
        expect(screen.getByText(/Built-in Microphone/)).toBeInTheDocument()
        expect(screen.queryByText(/Camera/)).not.toBeInTheDocument()
      })

      expect(screen.getByTestId('device-count')).toHaveTextContent('1')
    })

    it('auto-selects first device when none is selected', async () => {
      mockEnumerateDevices.mockResolvedValue([mockAudioInput1, mockAudioInput2])

      render(
        <DevicesProvider>
          <ContextConsumer />
        </DevicesProvider>,
      )

      await waitFor(() => {
        expect(screen.getByTestId('selected-device')).toHaveTextContent(
          'Selected: Built-in Microphone',
        )
      })
    })

    it('does not change selection if already has selected device', async () => {
      mockEnumerateDevices.mockResolvedValue([mockAudioInput1, mockAudioInput2])

      const { rerender } = render(
        <DevicesProvider>
          <ContextConsumer />
        </DevicesProvider>,
      )

      await waitFor(() => {
        expect(screen.getByTestId('selected-device')).toHaveTextContent(
          'Selected: Built-in Microphone',
        )
      })

      // Verify it stays selected
      rerender(
        <DevicesProvider>
          <ContextConsumer />
        </DevicesProvider>,
      )

      expect(screen.getByTestId('selected-device')).toHaveTextContent(
        'Selected: Built-in Microphone',
      )
    })

    it('sets loading state during device enumeration', async () => {
      mockEnumerateDevices.mockImplementation(
        () =>
          new Promise((resolve) => {
            setTimeout(() => resolve([mockAudioInput1]), 100)
          }),
      )

      render(
        <DevicesProvider>
          <ContextConsumer />
        </DevicesProvider>,
      )

      await waitFor(() => {
        expect(screen.getByTestId('loading-state')).toHaveTextContent('Loading complete')
      })
    })

    it('handles enumeration errors gracefully', async () => {
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {
        // Mocked to suppress error output during test
      })
      mockEnumerateDevices.mockRejectedValue(new Error('Permission denied'))

      render(
        <DevicesProvider>
          <ContextConsumer />
        </DevicesProvider>,
      )

      await waitFor(() => {
        expect(consoleErrorSpy).toHaveBeenCalledWith(
          'Failed to enumerate devices:',
          expect.any(Error),
        )
      })

      consoleErrorSpy.mockRestore()
    })

    it('registers devicechange listener on mount', async () => {
      mockEnumerateDevices.mockResolvedValue([mockAudioInput1])

      render(
        <DevicesProvider>
          <ContextConsumer />
        </DevicesProvider>,
      )

      await waitFor(() => {
        expect(mockAddEventListener).toHaveBeenCalledWith('devicechange', expect.any(Function))
      })
    })

    it('unregisters devicechange listener on unmount', async () => {
      mockEnumerateDevices.mockResolvedValue([mockAudioInput1])

      const { unmount } = render(
        <DevicesProvider>
          <ContextConsumer />
        </DevicesProvider>,
      )

      await waitFor(() => {
        expect(mockAddEventListener).toHaveBeenCalled()
      })

      unmount()

      expect(mockRemoveEventListener).toHaveBeenCalledWith('devicechange', expect.any(Function))
    })

    it('reloads devices when devicechange event fires', async () => {
      mockEnumerateDevices.mockResolvedValue([mockAudioInput1])

      render(
        <DevicesProvider>
          <ContextConsumer />
        </DevicesProvider>,
      )

      await waitFor(() => {
        expect(mockEnumerateDevices).toHaveBeenCalledTimes(1)
      })

      // Simulate devicechange event
      act(() => {
        const listener = mockAddEventListener.mock.calls[0][1] as () => void
        listener()
      })

      await waitFor(() => {
        expect(mockEnumerateDevices).toHaveBeenCalledTimes(2)
      })
    })

    it('handles empty device list', async () => {
      mockEnumerateDevices.mockResolvedValue([])

      render(
        <DevicesProvider>
          <ContextConsumer />
        </DevicesProvider>,
      )

      await waitFor(() => {
        expect(screen.getByText(/No devices available/)).toBeInTheDocument()
      })

      expect(screen.getByTestId('device-count')).toHaveTextContent('0')
    })
  })
})
