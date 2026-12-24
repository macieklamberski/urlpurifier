import { describe, expect, it } from 'bun:test'
import type { TrackingParam } from '../types.js'
import {
  deleteSessionPathParams,
  deleteTrackingParams,
  getPairHost,
  getTrackingMatcher,
  isTrackedPair,
  type PairHost,
} from './tracking.js'

type TrackingMatcher = ReturnType<typeof getTrackingMatcher>

const utmRegex = /^utm_/
const refHostRegex = /^example\.com$/
const decodedCfidRegex = /^11:714$/
const numericIdRegex = /^\d+$/

describe('getTrackingMatcher', () => {
  it('should sort params into lowercased literals, patterns and entries', () => {
    const value: Array<TrackingParam> = ['UTM_Source', utmRegex, { name: 'ref' }]
    const expected: TrackingMatcher = {
      literals: new Set(['utm_source']),
      patterns: [utmRegex],
      entries: [{ name: 'ref' }],
    }

    expect(getTrackingMatcher(value)).toEqual(expected)
  })

  it('should add the www. form of each host of an entry', () => {
    const value: Array<TrackingParam> = [{ name: 'ref', hosts: ['example.com'] }]
    const expected = [{ name: 'ref', hosts: ['example.com', 'www.example.com'] }]

    expect(getTrackingMatcher(value).entries).toEqual(expected)
  })

  it('should keep an entry whose hosts are a regex', () => {
    const value: Array<TrackingParam> = [{ name: 'ref', hosts: refHostRegex }]
    const expected = [{ name: 'ref', hosts: refHostRegex }]

    expect(getTrackingMatcher(value).entries).toEqual(expected)
  })

  it('should return the same matcher for the same list', () => {
    const value: Array<TrackingParam> = ['utm_source']

    expect(getTrackingMatcher(value)).toBe(getTrackingMatcher(value))
  })

  it('should return an empty matcher for an empty list', () => {
    const value: Array<TrackingParam> = []
    const expected: TrackingMatcher = {
      literals: new Set(),
      patterns: [],
      entries: [],
    }

    expect(getTrackingMatcher(value)).toEqual(expected)
  })
})

describe('getPairHost', () => {
  it('should read the host without www.', () => {
    const value = new URL('https://www.example.com/page')
    const expected: PairHost = { host: 'example.com', url: value, hostMatches: new Map() }

    expect(getPairHost(value)).toEqual(expected)
  })

  it('should read the host without its trailing dot', () => {
    const value = new URL('https://example.com./page')
    const expected: PairHost = { host: 'example.com', url: value, hostMatches: new Map() }

    expect(getPairHost(value)).toEqual(expected)
  })
})

describe('isTrackedPair', () => {
  it('should match a literal name', () => {
    const matcher = getTrackingMatcher(['utm_source'])
    const value = getPairHost(new URL('https://example.com/'))

    expect(isTrackedPair(matcher, 'utm_source', 'news', value)).toBe(true)
  })

  it('should match a name by pattern', () => {
    const matcher = getTrackingMatcher([utmRegex])
    const value = getPairHost(new URL('https://example.com/'))

    expect(isTrackedPair(matcher, 'utm_medium', 'email', value)).toBe(true)
  })

  it('should match an entry whose value passes its regex', () => {
    const matcher = getTrackingMatcher([{ name: 'id', value: numericIdRegex }])
    const value = getPairHost(new URL('https://example.com/'))

    expect(isTrackedPair(matcher, 'id', '12345', value)).toBe(true)
  })

  it('should match an entry whose value test passes', () => {
    const matcher = getTrackingMatcher([
      { name: 'ref', value: (_value, host) => host === 'example.com' },
    ])
    const value = getPairHost(new URL('https://www.example.com/'))

    expect(isTrackedPair(matcher, 'ref', 'nav', value)).toBe(true)
  })

  it('should match an entry on the www. form of a listed host', () => {
    const matcher = getTrackingMatcher([{ name: 'ref', hosts: ['example.com'] }])
    const value = getPairHost(new URL('https://www.example.com/'))

    expect(isTrackedPair(matcher, 'ref', 'nav', value)).toBe(true)
  })

  it('should match an entry on a host regex tested without www.', () => {
    const matcher = getTrackingMatcher([{ name: 'ref', hosts: refHostRegex }])
    const value = getPairHost(new URL('https://www.example.com/'))

    expect(isTrackedPair(matcher, 'ref', 'nav', value)).toBe(true)
  })

  it('should not match an entry on another host', () => {
    const matcher = getTrackingMatcher([{ name: 'ref', hosts: ['example.com'] }])
    const value = getPairHost(new URL('https://example.org/'))

    expect(isTrackedPair(matcher, 'ref', 'nav', value)).toBe(false)
  })

  it('should not match an entry whose value fails its regex', () => {
    const matcher = getTrackingMatcher([{ name: 'id', value: numericIdRegex }])
    const value = getPairHost(new URL('https://example.com/'))

    expect(isTrackedPair(matcher, 'id', 'article', value)).toBe(false)
  })

  it('should not match a name no param lists', () => {
    const matcher = getTrackingMatcher(['utm_source', utmRegex])
    const value = getPairHost(new URL('https://example.com/'))

    expect(isTrackedPair(matcher, 'page', '2', value)).toBe(false)
  })

  it('should not match a host entry on a pair host without a url', () => {
    const matcher = getTrackingMatcher([{ name: 'ref', hosts: ['example.com'] }])
    const value: PairHost = { host: 'example.com', url: undefined, hostMatches: new Map() }

    expect(isTrackedPair(matcher, 'ref', 'nav', value)).toBe(false)
  })
})

describe('deleteSessionPathParams', () => {
  it('should delete a session id from the path', () => {
    const value = new URL('https://example.com/external-link.jspa;jsessionid=A1B2C3?url=x')
    const expected = 'https://example.com/external-link.jspa?url=x'

    deleteSessionPathParams(value)

    expect(value.href).toBe(expected)
  })

  it('should keep a path param that is no session id', () => {
    const value = new URL('https://example.com/page;ts=1;jsessionid=A1B2C3')
    const expected = 'https://example.com/page;ts=1'

    deleteSessionPathParams(value)

    expect(value.href).toBe(expected)
  })

  it('should keep the path of a signed url whole', () => {
    const value = new URL('https://example.com/file.mp3;jsessionid=A1B2C3?sig=9f8e7d')
    const expected = 'https://example.com/file.mp3;jsessionid=A1B2C3?sig=9f8e7d'

    deleteSessionPathParams(value)

    expect(value.href).toBe(expected)
  })

  it('should keep a path without path params', () => {
    const value = new URL('https://example.com/page?jsessionid=A1B2C3')
    const expected = 'https://example.com/page?jsessionid=A1B2C3'

    deleteSessionPathParams(value)

    expect(value.href).toBe(expected)
  })
})

describe('deleteTrackingParams', () => {
  it('should delete tracking params and keep the rest as written', () => {
    const value = new URL('https://example.com/page?utm_source=news&q=a%20b&flag')
    const expected = 'https://example.com/page?q=a%20b&flag'

    deleteTrackingParams(value, ['utm_source'])

    expect(value.href).toBe(expected)
  })

  it('should match a literal name in any case', () => {
    const value = new URL('https://example.com/page?UTM_Source=news&q=shoes')
    const expected = 'https://example.com/page?q=shoes'

    deleteTrackingParams(value, ['utm_source'])

    expect(value.href).toBe(expected)
  })

  it('should test a pattern against the lowercased name', () => {
    const value = new URL('https://example.com/page?UTM_Medium=email&q=shoes')
    const expected = 'https://example.com/page?q=shoes'

    deleteTrackingParams(value, [utmRegex])

    expect(value.href).toBe(expected)
  })

  it('should drop the query when every param is tracking', () => {
    const value = new URL('https://example.com/page?utm_source=news&utm_medium=email')
    const expected = 'https://example.com/page'

    deleteTrackingParams(value, [utmRegex])

    expect(value.href).toBe(expected)
  })

  it('should delete a listed session id from the path', () => {
    const value = new URL('https://example.com/page;jsessionid=A1B2C3?q=shoes')
    const expected = 'https://example.com/page?q=shoes'

    deleteTrackingParams(value, ['jsessionid'])

    expect(value.href).toBe(expected)
  })

  it('should delete a session id from the path on a host its entry covers', () => {
    const value = new URL('https://example.com/page;cfid=11714?q=shoes')
    const expected = 'https://example.com/page?q=shoes'

    deleteTrackingParams(value, [{ name: 'cfid', hosts: ['example.com'] }])

    expect(value.href).toBe(expected)
  })

  it('should test the decoded value of a session id in the path', () => {
    const value = new URL('https://example.com/page;cfid=11%3A714?q=shoes')
    const expected = 'https://example.com/page?q=shoes'

    deleteTrackingParams(value, [{ name: 'cfid', value: decodedCfidRegex }])

    expect(value.href).toBe(expected)
  })

  it('should keep a session id in the path on a host its entry does not cover', () => {
    const value = new URL('https://example.org/page;cfid=11714?q=shoes')
    const expected = 'https://example.org/page;cfid=11714?q=shoes'

    deleteTrackingParams(value, [{ name: 'cfid', hosts: ['example.com'] }])

    expect(value.href).toBe(expected)
  })

  it('should read the first name after a doubled ?', () => {
    const value = new URL('https://example.com/page??utm_source=news&q=shoes')
    const expected = 'https://example.com/page?q=shoes'

    deleteTrackingParams(value, ['utm_source'])

    expect(value.href).toBe(expected)
  })

  it('should keep a signed query whole', () => {
    const value = new URL('https://cdn.example.com/file.mp3?utm_source=news&sig=9f8e7d')
    const expected = 'https://cdn.example.com/file.mp3?utm_source=news&sig=9f8e7d'

    deleteTrackingParams(value, ['utm_source'])

    expect(value.href).toBe(expected)
  })

  it('should match a signature param in any case', () => {
    const value = new URL('https://cdn.example.com/file.mp3?utm_source=news&X-Amz-Signature=9f8e')
    const expected = 'https://cdn.example.com/file.mp3?utm_source=news&X-Amz-Signature=9f8e'

    deleteTrackingParams(value, ['utm_source'])

    expect(value.href).toBe(expected)
  })

  it('should keep a url without a query', () => {
    const value = new URL('https://example.com/page')
    const expected = 'https://example.com/page'

    deleteTrackingParams(value, ['utm_source'])

    expect(value.href).toBe(expected)
  })
})
