import '@testing-library/jest-dom'
import { renderHook } from '@testing-library/react'

import useModelProgress from '@/hooks/useModelProgress'

describe('useModelProgress', () => {
  it('returns expected properties with initial values', () => {
    const { result } = renderHook(() => useModelProgress())

    expect(result.current).toHaveProperty('status')
    expect(result.current).toHaveProperty('message')
    expect(result.current).toHaveProperty('progress')
    expect(result.current).toHaveProperty('loading')
    expect(result.current).toHaveProperty('ready')
    expect(result.current).toHaveProperty('errored')
    expect(result.current.status).toBe('idle')
    expect(result.current.message).toBe('')
    expect(result.current.progress).toBeUndefined()
    expect(result.current.loading).toBe(false)
    expect(result.current.ready).toBe(false)
    expect(result.current.errored).toBe(false)
  })
})
