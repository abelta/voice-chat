import { renderHook, waitFor } from '@testing-library/react'

import { DevicesProvider } from '@/context/DevicesContext'
import useDevices from '@/hooks/useDevices'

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

describe('useDevices', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockEnumerateDevices.mockResolvedValue([])
  })

  it('returns context when used within DevicesProvider', async () => {
    const { result } = renderHook(() => useDevices(), {
      wrapper: DevicesProvider,
    })

    expect(result.current).toBeDefined()
    expect(Array.isArray(result.current.devices)).toBe(true)
    expect(typeof result.current.isLoading).toBe('boolean')
    expect(typeof result.current.setSelectedDevice).toBe('function')

    // Wait for async device enumeration to complete
    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })
  })

  it('throws error when used outside DevicesProvider', () => {
    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {
      // Mocked to suppress error output during test
    })

    expect(() => {
      renderHook(() => useDevices())
    }).toThrow('useDevices must be used within a DevicesProvider')

    consoleErrorSpy.mockRestore()
  })
})
