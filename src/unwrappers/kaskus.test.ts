import { describe, expect, it } from 'bun:test'
import { unwrapKaskus } from './kaskus.js'

describe('unwrapKaskus', () => {
  it('should extract the target', () => {
    const value = new URL(
      'https://www.kaskus.co.id/redirect?url=https%3A%2F%2Fexample.com%2F2012%2F09%2Fpost.html',
    )
    const expected = 'https://example.com/2012/09/post.html'

    expect(unwrapKaskus(value)).toBe(expected)
  })

  it('should extract an unencoded target', () => {
    const value = new URL('http://kaskus.co.id/redirect?url=http://example.com/')
    const expected = 'http://example.com/'

    expect(unwrapKaskus(value)).toBe(expected)
  })

  it('should extract a target from the marketplace', () => {
    const value = new URL('https://fjb.kaskus.co.id/redirect?url=https%3A%2F%2Fexample.com%2F')
    const expected = 'https://example.com/'

    expect(unwrapKaskus(value)).toBe(expected)
  })

  it('should extract a target from the mobile site', () => {
    const value = new URL('https://m.kaskus.co.id/redirect?url=https://example.com')
    const expected = 'https://example.com'

    expect(unwrapKaskus(value)).toBe(expected)
  })

  it('should return undefined without a target', () => {
    const value = new URL('https://www.kaskus.co.id/redirect')

    expect(unwrapKaskus(value)).toBeUndefined()
  })

  it('should return undefined for another path', () => {
    const value = new URL(
      'https://www.kaskus.co.id/user/login/redirect?url=https%3A%2F%2Fexample.com%2F',
    )

    expect(unwrapKaskus(value)).toBeUndefined()
  })

  it('should return undefined on another host', () => {
    const value = new URL('https://example.com/redirect?url=https%3A%2F%2Fexample.org%2F')

    expect(unwrapKaskus(value)).toBeUndefined()
  })
})
