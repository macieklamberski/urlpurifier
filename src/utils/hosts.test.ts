import { describe, expect, it } from 'bun:test'
import {
  foldWwwHosts,
  getBrandLabels,
  getLastSegment,
  isFoldedHostOf,
  normalizeHost,
} from './hosts.js'

const redirectHostRegex = /^redirect\.example\.com$/

describe('foldWwwHosts', () => {
  it('should add the www. form of a bare host', () => {
    const value = 'redirect.example.com'
    const expected = ['redirect.example.com', 'www.redirect.example.com']

    expect(foldWwwHosts(value)).toEqual(expected)
  })

  it('should keep an IP address alone', () => {
    const value = '192.0.2.1'
    const expected = ['192.0.2.1']

    expect(foldWwwHosts(value)).toEqual(expected)
  })

  it('should keep a host of one label alone', () => {
    const value = 'localhost'
    const expected = ['localhost']

    expect(foldWwwHosts(value)).toEqual(expected)
  })
})

describe('isFoldedHostOf', () => {
  it('should match the www. form of a listed host', () => {
    const value = new URL('https://www.redirect.example.com/')

    expect(isFoldedHostOf(value, ['redirect.example.com'])).toBe(true)
  })

  it('should match the bare form of a listed www. host', () => {
    const value = new URL('https://redirect.example.com/')

    expect(isFoldedHostOf(value, 'www.redirect.example.com')).toBe(true)
  })

  it('should return false on the www. form of a host given as a regex', () => {
    const value = new URL('https://www.redirect.example.com/')

    expect(isFoldedHostOf(value, redirectHostRegex)).toBe(false)
  })
})

describe('normalizeHost', () => {
  it('should drop a trailing dot', () => {
    const value = new URL('https://www.example.com./')
    const expected = 'www.example.com'

    expect(normalizeHost(value)).toBe(expected)
  })

  it('should lowercase the host of a url with a scheme other than http', () => {
    const value = new URL('feed://Example.com/rss')
    const expected = 'example.com'

    expect(normalizeHost(value)).toBe(expected)
  })
})

describe('getLastSegment', () => {
  it('should return the last segment of a path', () => {
    const value = '/forum/go.php'
    const expected = 'go.php'

    expect(getLastSegment(value)).toBe(expected)
  })

  it('should return the segment before a trailing slash', () => {
    const value = '/forum/redirect/'
    const expected = 'redirect'

    expect(getLastSegment(value)).toBe(expected)
  })

  it('should return an empty segment for the root path', () => {
    const value = '/'
    const expected = ''

    expect(getLastSegment(value)).toBe(expected)
  })

  it('should return an empty segment for a path ending in two slashes', () => {
    const value = '/redirect//'
    const expected = ''

    expect(getLastSegment(value)).toBe(expected)
  })

  it('should return the segment in lowercase', () => {
    const value = '/Forum/GO.PHP'
    const expected = 'go.php'

    expect(getLastSegment(value)).toBe(expected)
  })
})

describe('getBrandLabels', () => {
  it('should return the host itself for a host of one label', () => {
    const value = 'localhost'
    const expected = ['localhost']

    expect(getBrandLabels(value)).toEqual(expected)
  })

  it('should return the label before the tld for a host of two labels', () => {
    const value = 'example.com'
    const expected = ['example']

    expect(getBrandLabels(value)).toEqual(expected)
  })

  it('should return the labels before a tld of one or two labels for a longer host', () => {
    const value = 'www.example.co.uk'
    const expected = ['co', 'example']

    expect(getBrandLabels(value)).toEqual(expected)
  })

  it('should return both labels of a host of three labels', () => {
    const value = 'example.co.uk'
    const expected = ['co', 'example']

    expect(getBrandLabels(value)).toEqual(expected)
  })
})
