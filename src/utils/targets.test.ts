import { describe, expect, it } from 'bun:test'
import { decodeBase64, resolveUrl, toRawUrl } from 'trousse'
import type { RepairUrlFn, ResolveUrlFn } from '../types.js'
import {
  decodePathTarget,
  isHttpTarget,
  readDecodedParamTarget,
  readFragmentParamTarget,
  readParamTarget,
  repairTarget,
  resolvePathTarget,
  restoreScheme,
} from './targets.js'

const junkHostTargets = [
  '%20www.example.com/ep.mp3',
  '.www.example.com/ep.mp3',
  'www.example.com:/ep.mp3',
]

const nonUrlTargets = [
  '/local/page',
  'Example News Today',
  'mailto:jobs@example.com',
  'myapp://open',
  'com.example.app://open/post',
  '2024/https://example.com/page',
  '05.10.2025:',
  'P.L.Travers:',
  'D:\\zyfiles\\x\\2000C0JK.txt',
  '.l.WwRzQ--~D',
  'https://example.com@example.net/',
]

const numericHostTargets = ['https:/2020/12/post', 'http:80', 'http:3.14', 'http://2130706433/post']

const ipAddressTargets = ['http//127.0.0.1/a', 'http:/127.0.0.1/a', 'http://127.0.0.1/a']

const slashedTargets = [
  '/example.com/post',
  '//example.com/post',
  '%20/example.com/post',
  '\\example.com/post',
]

describe('repairTarget', () => {
  it.each(junkHostTargets)('should repair %s behind https', (value) => {
    const expected = 'https://www.example.com/ep.mp3'

    expect<string | undefined>(repairTarget(toRawUrl(value))).toBe(expected)
  })

  it.each(numericHostTargets)('should return undefined for the number in %s', (value) => {
    expect(repairTarget(toRawUrl(value))).toBeUndefined()
  })

  it.each(ipAddressTargets)('should keep the address %s spells out', (value) => {
    const expected = 'http://127.0.0.1/a'

    expect<string | undefined>(repairTarget(toRawUrl(value))).toBe(expected)
  })

  it('should throw when repairUrlFn answers with a promise', () => {
    // biome-ignore lint/plugin/noDoubleCast: A caller can pass a hook answering a promise.
    const promisingRepairUrlFn = (() => {
      return Promise.resolve('https://example.org/other')
    }) as unknown as RepairUrlFn
    const value = toRawUrl('https://example.com/post')
    const throwing = () => {
      return repairTarget(value, undefined, { repairUrlFn: promisingRepairUrlFn })
    }

    expect(throwing).toThrow('repairUrlFn returned a promise')
  })

  it('should resolve a target with no scheme once', () => {
    const markingResolveUrlFn: ResolveUrlFn = (url, baseUrl) => {
      const resolved = resolveUrl(url, baseUrl)

      if (!resolved) {
        return
      }

      return `${resolved}#resolved`
    }
    const value = toRawUrl('www.example.com/ep.mp3')
    const expected = 'https://www.example.com/ep.mp3#resolved'

    expect(repairTarget(value, undefined, { resolveUrlFn: markingResolveUrlFn })).toBe<string>(
      expected,
    )
  })

  it('should read a target with no scheme whose query holds a url as a host', () => {
    const value = toRawUrl('www.example.com?url=https://example.org/post')
    const expected = 'https://www.example.com?url=https://example.org/post'

    expect(repairTarget(value)).toBe<string>(expected)
  })

  it('should read an IPv6 target with no scheme as a host', () => {
    const value = toRawUrl('[2001:db8::1]/post')
    const expected = 'https://[2001:db8::1]/post'

    expect<string | undefined>(repairTarget(value)).toBe(expected)
  })

  it('should resolve a path target against the base', () => {
    const value = toRawUrl('/media/photo.png')
    const expected = 'https://example.com/media/photo.png'

    expect<string | undefined>(repairTarget(value, 'https://example.com')).toBe(expected)
  })

  it('should resolve a path target whose slash is an escaped character against the base', () => {
    const value = toRawUrl('&#47;media/photo.png')
    const expected = 'https://example.com/media/photo.png'

    expect<string | undefined>(repairTarget(value, 'https://example.com')).toBe(expected)
  })

  it('should give resolveUrlFn the base of a path target on every call', () => {
    const readerResolveUrlFn: ResolveUrlFn = (url, baseUrl = 'https://reader.example.net') => {
      return resolveUrl(url, baseUrl)
    }
    const value = toRawUrl('/media/photo.png')
    const options = { resolveUrlFn: readerResolveUrlFn }
    const expected = 'https://example.com/media/photo.png'

    expect<string | undefined>(repairTarget(value, 'https://example.com', options)).toBe(expected)
  })

  it('should return undefined for a path target without a base that resolveUrlFn joins', () => {
    const readerResolveUrlFn: ResolveUrlFn = (url, baseUrl = 'https://reader.example.net') => {
      return resolveUrl(url, baseUrl)
    }
    const value = toRawUrl('/media/photo.png')

    expect(repairTarget(value, undefined, { resolveUrlFn: readerResolveUrlFn })).toBeUndefined()
  })

  it('should keep the host of a target written behind a slash beside a base', () => {
    const value = toRawUrl('/https://www.example.org/post')
    const expected = 'https://www.example.org/post'

    expect<string | undefined>(repairTarget(value, 'https://example.com')).toBe(expected)
  })

  it('should read a target with no scheme as a host beside a base', () => {
    const value = toRawUrl('www.example.org/post')
    const expected = 'https://www.example.org/post'

    expect<string | undefined>(repairTarget(value, 'https://example.com')).toBe(expected)
  })

  it('should return undefined for a path target without a base', () => {
    expect(repairTarget(toRawUrl('/media/photo.png'))).toBeUndefined()
  })

  it('should repair a chain of escaped ampersands', () => {
    const value = toRawUrl(
      'https://play.example.com/store/apps/details?id=com.example.game&amp;amp;amp;hl=fr',
    )
    const expected = 'https://play.example.com/store/apps/details?id=com.example.game&hl=fr'

    expect<string | undefined>(repairTarget(value)).toBe(expected)
  })

  it.each(nonUrlTargets)('should return undefined for %s', (value) => {
    expect(repairTarget(toRawUrl(value))).toBeUndefined()
  })
})

describe('isHttpTarget', () => {
  it('should return false for a missing target', () => {
    expect(isHttpTarget(undefined, {})).toBe(false)
  })
})

describe('readParamTarget', () => {
  it('should read a raw plus in an encoded target as a space by default', () => {
    const value = new URL('https://share.example.com/?url=https%3A%2F%2Fwww.example.com%2Fa+b')
    const expected = 'https://www.example.com/a b'

    expect(readParamTarget(value, 'url', {})).toBe(expected)
  })

  it('should keep a raw plus in an encoded target with plus set to keep', () => {
    const value = new URL('https://share.example.com/?url=https%3A%2F%2Fwww.example.com%2Fa+b')
    const expected = 'https://www.example.com/a+b'

    expect(readParamTarget(value, 'url', { plus: 'keep' })).toBe(expected)
  })

  it('should read a raw plus in an unencoded target as a space with plus set to space', () => {
    const value = new URL('https://share.example.com/?url=https://www.example.com/a+b')
    const expected = 'https://www.example.com/a b'

    expect(readParamTarget(value, 'url', { plus: 'space' })).toBe(expected)
  })

  it('should return undefined for a relative value', () => {
    const value = new URL('https://share.example.com/?url=/local/page')

    expect(readParamTarget(value, 'url', {})).toBeUndefined()
  })

  it('should return undefined for a value in another scheme', () => {
    const value = new URL('https://share.example.com/?url=myapp://open')

    expect(readParamTarget(value, 'url', {})).toBeUndefined()
  })

  it('should drop the link fragment', () => {
    const value = new URL('https://share.example.com/?url=https://www.example.com/episode&t=#195')
    const expected = 'https://www.example.com/episode'

    expect(readParamTarget(value, 'url', {})).toBe(expected)
  })
})

describe('readFragmentParamTarget', () => {
  it('should read an encoded target from the fragment', () => {
    const value = new URL(
      'https://share.example.com/share#url=https%3A%2F%2Fexample.com%2Fpost&title=Post',
    )
    const expected = 'https://example.com/post'

    expect(readFragmentParamTarget(value, 'url', {})).toBe(expected)
  })

  it('should read an unencoded target from the fragment', () => {
    const value = new URL('https://share.example.com/share#url=https://example.com/a+b/')
    const expected = 'https://example.com/a+b/'

    expect(readFragmentParamTarget(value, 'url', {})).toBe(expected)
  })

  it('should not read the param from the query', () => {
    const value = new URL('https://share.example.com/share?url=https%3A%2F%2Fexample.com%2Fpost')

    expect(readFragmentParamTarget(value, 'url', {})).toBeUndefined()
  })

  it("should keep the target's own fragment after a raw #", () => {
    const value = new URL('https://share.example.com/share#url=https://example.com/post#comments')
    const expected = 'https://example.com/post#comments'

    expect(readFragmentParamTarget(value, 'url', {})).toBe(expected)
  })

  it("should keep the target's own fragment before the next param", () => {
    const value = new URL(
      'https://share.example.com/share#url=https://example.com/post#comments&title=Post',
    )
    const expected = 'https://example.com/post#comments'

    expect(readFragmentParamTarget(value, 'url', {})).toBe(expected)
  })

  it('should return undefined for a relative value', () => {
    const value = new URL('https://share.example.com/share#url=/local/page')

    expect(readFragmentParamTarget(value, 'url', {})).toBeUndefined()
  })
})

describe('readDecodedParamTarget', () => {
  it('should return the target a base64 value holds', () => {
    const value = new URL('https://click.example.com/?u=aHR0cHM6Ly93d3cuZXhhbXBsZS5jb20vcG9zdA')
    const expected = 'https://www.example.com/post'

    expect(readDecodedParamTarget(value, 'u', decodeBase64, {})).toBe(expected)
  })

  it('should return undefined for a relative value that decodes to junk', () => {
    const value = new URL('https://click.example.com/?u=/local/page')

    expect(readDecodedParamTarget(value, 'u', decodeBase64, {})).toBeUndefined()
  })
})

describe('decodePathTarget', () => {
  it('should decode a target whose scheme is percent-encoded', () => {
    const value = 'https%3A%2F%2Fexample.com%2Fa%2520b.mp3'
    const expected = 'https://example.com/a%20b.mp3'

    expect(decodePathTarget(value)).toBe(expected)
  })

  it('should decode a target whose scheme is percent-encoded twice', () => {
    const value = 'https%253A%252F%252Fexample.com%252Fa.mp3'
    const expected = 'https://example.com/a.mp3'

    expect(decodePathTarget(value)).toBe(expected)
  })

  it('should decode a target whose slashes are percent-encoded after a raw colon', () => {
    const value = 'https:%2F%2Fexample.com%2Fnews'
    const expected = 'https://example.com/news'

    expect(decodePathTarget(value)).toBe(expected)
  })

  it('should decode a target whose slashes are percent-encoded twice after a raw colon', () => {
    const value = 'https:%252F%252Fexample.com%252Fnews'
    const expected = 'https://example.com/news'

    expect(decodePathTarget(value)).toBe(expected)
  })

  it('should decode a target whose colon alone is percent-encoded', () => {
    const value = 'http%3A//example.com/a%20b'
    const expected = 'http://example.com/a b'

    expect(decodePathTarget(value)).toBe(expected)
  })

  it('should keep a raw target with a scheme as written', () => {
    const value = 'https://example.com/a%20b.mp3'
    const expected = 'https://example.com/a%20b.mp3'

    expect(decodePathTarget(value)).toBe(expected)
  })

  it('should keep a raw target without a scheme as written', () => {
    const value = 'example.com/a%2Fb.mp3'
    const expected = 'example.com/a%2Fb.mp3'

    expect(decodePathTarget(value)).toBe(expected)
  })
})

describe('resolvePathTarget', () => {
  it('should keep the query of the link after a raw target', () => {
    const value = new URL('https://wrapper.example.com/r/https://example.com/post?id=7')
    const target = 'https://example.com/post'
    const expected = 'https://example.com/post?id=7'

    expect(resolvePathTarget(value, target)).toBe(expected)
  })

  it('should drop the query of the link after an encoded target', () => {
    const value = new URL('https://wrapper.example.com/r/https%3A%2F%2Fexample.com%2Fpost?w=640')
    const target = 'https%3A%2F%2Fexample.com%2Fpost'
    const expected = 'https://example.com/post'

    expect(resolvePathTarget(value, target)).toBe(expected)
  })

  it('should drop the query of the link after a target encoded twice', () => {
    const value = new URL(
      'https://wrapper.example.com/r/https%253A%252F%252Fexample.com%252Fpost?w=640',
    )
    const target = 'https%253A%252F%252Fexample.com%252Fpost'
    const expected = 'https://example.com/post'

    expect(resolvePathTarget(value, target)).toBe(expected)
  })

  it('should keep the query of the link after a target with its colon alone encoded', () => {
    const value = new URL('https://wrapper.example.com/r/https%3A//example.com/post?id=7')
    const target = 'https%3A//example.com/post'
    const expected = 'https://example.com/post?id=7'

    expect(resolvePathTarget(value, target)).toBe(expected)
  })

  it('should give a target without a scheme the scheme passed', () => {
    const value = new URL('https://wrapper.example.com/r/example.com/post')
    const target = 'example.com/post'
    const expected = 'http://example.com/post'

    expect(restoreScheme(resolvePathTarget(value, target), 'http', {})).toBe(expected)
  })

  it('should keep the scheme of a decoded target over the scheme passed', () => {
    const value = new URL('https://wrapper.example.com/r/https%3A%2F%2Fexample.com%2Fpost')
    const target = 'https%3A%2F%2Fexample.com%2Fpost'
    const expected = 'https://example.com/post'

    expect(restoreScheme(resolvePathTarget(value, target), 'http', {})).toBe(expected)
  })

  it('should leave a target without a scheme as written with no scheme passed', () => {
    const value = new URL('https://wrapper.example.com/r/example.com/post')
    const target = 'example.com/post'

    expect(resolvePathTarget(value, target)).toBe(target)
  })
})

describe('restoreScheme', () => {
  it('should give the scheme to a feed target that names no http scheme', () => {
    const value = 'feed://example.com/rss'
    const expected = 'http://example.com/rss'

    expect(restoreScheme(value, 'http', {})).toBe(expected)
  })

  it.each(slashedTargets)('should give the scheme to %s', (value) => {
    const expected = 'http://example.com/post'

    expect(restoreScheme(value, 'http', {})).toBe(expected)
  })

  it('should return undefined for a target in another scheme', () => {
    const value = 'com.example.app://open/post'

    expect(restoreScheme(value, 'http', {})).toBeUndefined()
  })

  it('should return undefined for a date', () => {
    const value = '05.10.2025'

    expect(restoreScheme(value, 'http', {})).toBeUndefined()
  })
})
