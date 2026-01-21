import { fireEvent, render, screen } from '@testing-library/react'

import DeviceSelector from '@/components/DeviceSelector'
import useDevices from '@/hooks/useDevices'

jest.mock('@/hooks/useDevices', () => ({
  __esModule: true,
  default: jest.fn(),
}))

const mockUseDevices = useDevices as jest.MockedFunction<typeof useDevices>

const mockDevices: MediaDeviceInfo[] = [
  {
    deviceId: 'device-1',
    label: 'Microphone 1',
    kind: 'audioinput',
    groupId: 'group-1',
    toJSON: () => ({}),
  },
  {
    deviceId: 'device-2',
    label: 'Microphone 2',
    kind: 'audioinput',
    groupId: 'group-2',
    toJSON: () => ({}),
  },
]

const mockSetSelectedDevice = jest.fn()

describe('DeviceSelector', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockUseDevices.mockReturnValue({
      devices: mockDevices,
      selectedDevice: mockDevices[0],
      setSelectedDevice: mockSetSelectedDevice,
      isLoading: false,
    })
  })

  it('renders available devices and the current selection', () => {
    render(<DeviceSelector />)

    const options = screen.getAllByRole('option')
    expect(options).toHaveLength(mockDevices.length)
    expect(options[0]).toHaveTextContent('Microphone 1')
    expect(options[1]).toHaveTextContent('Microphone 2')

    const select = screen.getByRole('combobox') as HTMLSelectElement
    expect(select.value).toBe('device-1')
  })

  it('invokes callbacks when the selection changes', () => {
    const handleChange = jest.fn()
    render(<DeviceSelector onChange={handleChange} />)

    const select = screen.getByRole('combobox')
    fireEvent.change(select, { target: { value: 'device-2' } })

    expect(mockSetSelectedDevice).toHaveBeenCalledWith('device-2')
    expect(handleChange).toHaveBeenCalledWith('device-2')
  })

  it('renders the bluetooth warning message', () => {
    render(<DeviceSelector />)

    expect(
      screen.getByText('⚠️ Bluetooth mics degrade all system audio quality'),
    ).toBeInTheDocument()
  })

  it('applies a custom className to the root container', () => {
    const { container } = render(<DeviceSelector className="custom-class" />)

    expect(container.firstChild).toHaveClass('custom-class')
  })
})
