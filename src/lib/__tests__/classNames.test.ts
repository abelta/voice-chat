import classNames from '@/lib/classNames'

describe('classNames', () => {
  it('returns empty string when called with no arguments', () => {
    expect(classNames()).toBe('')
  })

  it('returns single class name', () => {
    expect(classNames('foo')).toBe('foo')
  })

  it('combines multiple class names', () => {
    expect(classNames('foo', 'bar')).toBe('foo bar')
  })

  it('filters out falsy values', () => {
    expect(classNames('foo', false, 'bar', null, undefined, 'baz')).toBe('foo bar baz')
  })

  it('handles conditional class names', () => {
    const isActive = true
    expect(classNames('base', isActive && 'active')).toBe('base active')
  })

  it('handles arrays', () => {
    expect(classNames(['foo', 'bar'])).toBe('foo bar')
  })

  it('handles objects with boolean values', () => {
    expect(classNames({ foo: true, bar: false, baz: true })).toBe('foo baz')
  })

  it('merges tailwind classes correctly', () => {
    expect(classNames('p-4', 'p-2')).toBe('p-2')
  })
})
