import { describe, expect, it } from 'bun:test'
import { purifyUrl } from '../clean.js'
import { unwrapGoogleCache } from './googleCache.js'

describe('unwrapGoogleCache', () => {
  it('should extract target without an id', () => {
    const value = new URL(
      'http://webcache.googleusercontent.com/search?q=cache:http://www.example.com/docs/pr/2001/pr0709.html',
    )
    const expected = 'http://www.example.com/docs/pr/2001/pr0709.html'

    expect(unwrapGoogleCache(value)).toBe(expected)
  })

  it('should extract target after the id', () => {
    const value = new URL(
      'https://webcache.googleusercontent.com/search?q=cache:_gaXFsYVmCgJ:https://www.example.com/search-api&cd=9&hl=en&ct=clnk&gl=cy',
    )
    const expected = 'https://www.example.com/search-api'

    expect(unwrapGoogleCache(value)).toBe(expected)
  })

  it('should give http to a target without a scheme and keep its encoded query', () => {
    const value = new URL(
      'https://webcache.googleusercontent.com/search?q=cache:D5otmZNe-wMJ:www.example.com/index.php%3Fm%3Dcms%26q%3Dview%26id%3D33+&cd=1&hl=en&ct=clnk',
    )
    const expected = 'http://www.example.com/index.php?m=cms&q=view&id=33'

    expect(unwrapGoogleCache(value)).toBe(expected)
  })

  it('should drop the searched words after the target', () => {
    const value = new URL(
      'http://webcache.googleusercontent.com/search?q=cache:D5otmZNe-wMJ:www.example.com/a+searched+words&cd=1',
    )
    const expected = 'http://www.example.com/a'

    expect(unwrapGoogleCache(value)).toBe(expected)
  })

  it('should drop the searched words after a target with a scheme and no id', () => {
    const value = new URL(
      'http://webcache.googleusercontent.com/search?q=cache:http://www.example.com/a+searched+words',
    )
    const expected = 'http://www.example.com/a'

    expect(unwrapGoogleCache(value)).toBe(expected)
  })

  it('should keep an escaped space in the target', () => {
    const value =
      'http://webcache.googleusercontent.com/search?q=cache:w05FlpXEw-4J:www.example.com/files/%2524FILE/SRO%20CONTRACT.doc+&cd=3&hl=en&ct=clnk'
    const expected = 'http://www.example.com/files/%24FILE/SRO%20CONTRACT.doc'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should extract an encoded target', () => {
    const value = new URL(
      'https://webcache.googleusercontent.com:443/search?q=cache%3Ahttps%3A%2F%2Fwww.example.com%2F20240403223541&oq=cache%3Ahttps%3A%2F%2Fwww.example.com%2F20240403223541',
    )
    const expected = 'https://www.example.com/20240403223541'

    expect(unwrapGoogleCache(value)).toBe(expected)
  })

  it('should extract a target encoded twice', () => {
    const value = new URL(
      'https://webcache.googleusercontent.com/search?q=cache:https%253A%252F%252Fwww.example.com%252Fpost',
    )
    const expected = 'https://www.example.com/post'

    expect(unwrapGoogleCache(value)).toBe(expected)
  })

  it('should return undefined for a search without cache:', () => {
    const value = new URL(
      'https://webcache.googleusercontent.com/search?q=http://www.example.com/post',
    )

    expect(unwrapGoogleCache(value)).toBeUndefined()
  })

  it('should return undefined when cache: follows other words', () => {
    const value = new URL(
      'https://webcache.googleusercontent.com/search?q=example+cache:www.example.com/post',
    )

    expect(unwrapGoogleCache(value)).toBeUndefined()
  })

  it('should return undefined when q param is missing', () => {
    const value = new URL('https://webcache.googleusercontent.com/search?hl=en')

    expect(unwrapGoogleCache(value)).toBeUndefined()
  })

  it('should return undefined for an id without a target', () => {
    const value = new URL('https://webcache.googleusercontent.com/search?q=cache:D5otmZNe-wMJ:')

    expect(unwrapGoogleCache(value)).toBeUndefined()
  })

  it('should keep the wrapper for a non-http target', () => {
    const value =
      'https://webcache.googleusercontent.com/search?q=cache:D5otmZNe-wMJ:ftp://www.example.com/a'

    expect(purifyUrl(value, { unwrappers: [unwrapGoogleCache] })).toBe(value)
  })

  it('should keep the wrapper for a non-http target without an id', () => {
    const value =
      'https://webcache.googleusercontent.com/search?q=cache:ftp://www.example.com/pub/FAQ.html'

    expect(purifyUrl(value, { unwrappers: [unwrapGoogleCache] })).toBe(value)
  })

  it('should return undefined for another path on the host', () => {
    const value = new URL(
      'https://webcache.googleusercontent.com/url?q=cache:http://www.example.com/post',
    )

    expect(unwrapGoogleCache(value)).toBeUndefined()
  })

  it('should return undefined for the same shape on another host', () => {
    const value = new URL('https://example.org/search?q=cache:http://www.example.com/post')

    expect(unwrapGoogleCache(value)).toBeUndefined()
  })
})
