import { describe, expect, it } from 'bun:test'
import type { ResolveUrlFn } from 'trousse'
import { purifyUrl } from '../clean.js'
import { unwrapGoogleConsent } from './googleConsent.js'

const otherPaths: Array<string> = [
  '/d?continue=https://www.google.com/maps',
  '/x/m?continue=https://www.google.com/maps',
  '/m/extra?continue=https://www.google.com/maps',
]

const otherHosts: Array<string> = [
  'consent.google.example.com',
  'my.consent.google.com',
  'consent.youtube.com.example.com',
]

describe('unwrapGoogleConsent', () => {
  it('should extract an encoded YouTube target from /m', () => {
    const value = new URL(
      'https://consent.youtube.com/m?continue=https%3A%2F%2Fwww.youtube.com%2Fplaylist%3Flist%3DPLM7E0xpg70rFddUeGYGNYSLGNZORa9Uwo%26cbrd%3D1&gl=DE&m=0&pc=yt&cm=2&hl=de&src=1',
    )
    const expected = 'https://www.youtube.com/playlist?list=PLM7E0xpg70rFddUeGYGNYSLGNZORa9Uwo'

    expect(unwrapGoogleConsent(value)).toBe(expected)
  })

  it('should extract a target with only its query encoded from /ml', () => {
    const value = new URL(
      'https://consent.youtube.com/ml?continue=https://www.youtube.com/watch?t%3D215%26v%3DJdBYVNuky1M%26feature%3Dyoutu.be&gl=DE&hl=de&pc=yt&uxe=23983172&src=1',
    )
    const expected = 'https://www.youtube.com/watch?t=215&v=JdBYVNuky1M&feature=youtu.be'

    expect(unwrapGoogleConsent(value)).toBe(expected)
  })

  it('should extract a target from /dl', () => {
    const value = new URL(
      'https://consent.youtube.com/dl?continue=https://www.youtube.com/user/GeographyNow/?ucbcb%3D1&gl=GB&hl=en-GB&pc=yt&uxe=23983171&src=1',
    )
    const expected = 'https://www.youtube.com/user/GeographyNow/'

    expect(unwrapGoogleConsent(value)).toBe(expected)
  })

  it('should extract a Google Maps target', () => {
    const value = new URL(
      'https://consent.google.com/m?continue=https://www.google.com/maps/dir/Current%2BLocation/64.1124773,-21.9031034&gl=IS&m=0&pc=m&uxe=eomtm&cm=2&hl=en&src=1',
    )
    const expected = 'https://www.google.com/maps/dir/Current+Location/64.1124773,-21.9031034'

    expect(unwrapGoogleConsent(value)).toBe(expected)
  })

  it('should extract a target on a country domain', () => {
    const value = new URL(
      'https://consent.google.es/m?continue=https://www.google.es/maps/place/Albergue&gl=ES&m=0&pc=m&hl=es&src=1',
    )
    const expected = 'https://www.google.es/maps/place/Albergue'

    expect(unwrapGoogleConsent(value)).toBe(expected)
  })

  it('should drop the param YouTube added to a target with no other', () => {
    const value = new URL(
      'https://consent.youtube.com/m?continue=https%3A%2F%2Fwww.youtube.com%2F%40CrackingTheCryptic%3Fcbrd%3D1&gl=DE&m=0&pc=yt&cm=2&hl=de&src=1',
    )
    const expected = 'https://www.youtube.com/@CrackingTheCryptic'

    expect(unwrapGoogleConsent(value)).toBe(expected)
  })

  it('should drop both params and keep the rest of the target', () => {
    const value = new URL(
      'https://consent.youtube.com/m?continue=https%3A%2F%2Fwww.youtube.com%2Fwatch%3Fcbrd%3D1%26v%3DJdBYVNuky1M%26ucbcb%3D1%23t%3D215&gl=DE',
    )
    const expected = 'https://www.youtube.com/watch?v=JdBYVNuky1M#t=215'

    expect(unwrapGoogleConsent(value)).toBe(expected)
  })

  it('should return undefined without a target', () => {
    const value = new URL('https://consent.youtube.com/m?gl=DE&hl=de')

    expect(unwrapGoogleConsent(value)).toBeUndefined()
  })

  it.each(otherPaths)('should return undefined for the path %s', (path) => {
    const value = new URL(path, 'https://consent.google.com')

    expect(unwrapGoogleConsent(value)).toBeUndefined()
  })

  it.each(otherHosts)('should return undefined for the host %s', (host) => {
    const value = new URL(`https://${host}/m?continue=https://www.google.com/maps`)

    expect(unwrapGoogleConsent(value)).toBeUndefined()
  })

  it('should return undefined for the page a visitor saves a choice on', () => {
    const value = new URL('https://consent.google.com/save?continue=https://www.google.com/&gl=PL')

    expect(unwrapGoogleConsent(value)).toBeUndefined()
  })

  it('should return undefined for another Google host', () => {
    const value = new URL('https://accounts.google.com/m?continue=https://www.google.com/maps')

    expect(unwrapGoogleConsent(value)).toBeUndefined()
  })

  it('should unwrap the consent page by default', () => {
    const value = 'https://consent.youtube.com/m?continue=https://www.youtube.com/scouttvnl'
    const expected = 'https://www.youtube.com/scouttvnl'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should resolve the target once with a custom resolveUrlFn', () => {
    const resolveUrlFn: ResolveUrlFn = (url) => {
      return `https://proxy.example.com/?u=${encodeURIComponent(url)}`
    }
    const value = 'https://consent.youtube.com/m?continue=https://www.youtube.com/scouttvnl'
    const expected = 'https://proxy.example.com/?u=https%3A%2F%2Fwww.youtube.com%2Fscouttvnl'

    expect(purifyUrl(value, { resolveUrlFn })).toBe(expected)
  })
})
