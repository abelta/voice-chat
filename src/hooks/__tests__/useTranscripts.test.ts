import '@testing-library/jest-dom'
import { renderHook } from '@testing-library/react'

import { TranscriptsProvider } from '@/context/TranscriptsContext'
import useTranscripts from '@/hooks/useTranscripts'

describe('useTranscripts', () => {
  it('returns context values when used within TranscriptsProvider', () => {
    const { result } = renderHook(() => useTranscripts(), {
      wrapper: TranscriptsProvider,
    })

    expect(result.current).toHaveProperty('transcripts')
    expect(result.current).toHaveProperty('addTranscript')
    expect(result.current).toHaveProperty('clearTranscripts')
    expect(typeof result.current.addTranscript).toBe('function')
    expect(typeof result.current.clearTranscripts).toBe('function')
    expect(Array.isArray(result.current.transcripts)).toBe(true)
  })

  it('throws error when used outside TranscriptsProvider', () => {
    expect(() => {
      renderHook(() => useTranscripts())
    }).toThrow('useTranscripts must be used within a TranscriptsProvider')
  })
})
