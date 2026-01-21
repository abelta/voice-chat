import { renderHook } from '@testing-library/react'

import { DrawerProvider } from '@/context/DrawerContext'
import useDrawer from '@/hooks/useDrawer'

describe('useDrawer', () => {
  it('returns context when used within DrawerProvider', () => {
    const { result } = renderHook(() => useDrawer(), {
      wrapper: DrawerProvider,
    })

    expect(result.current).toBeDefined()
    expect(typeof result.current.isOpen).toBe('boolean')
    expect(typeof result.current.open).toBe('function')
    expect(typeof result.current.close).toBe('function')
    expect(typeof result.current.toggle).toBe('function')
  })

  it('throws error when used outside DrawerProvider', () => {
    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {
      // Mocked to suppress error output during test
    })

    expect(() => {
      renderHook(() => useDrawer())
    }).toThrow('useDrawer must be used within a DrawerProvider')

    consoleErrorSpy.mockRestore()
  })
})
