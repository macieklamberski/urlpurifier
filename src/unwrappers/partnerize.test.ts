import { describe, expect, it } from 'bun:test'
import { purifyUrl } from '../clean.js'
import { unwrapPartnerize } from './partnerize.js'

describe('unwrapPartnerize', () => {
  it('should extract a raw target', () => {
    const value = new URL(
      'https://prf.hn/click/camref:1100l4nWU/destination:https://www.example.com/dp/141438',
    )
    const expected = 'https://www.example.com/dp/141438'

    expect(unwrapPartnerize(value)).toBe(expected)
  })

  it('should extract a percent-encoded target', () => {
    const value = new URL(
      'https://prf.hn/click/camref:1100l4nWU/destination:https%3A%2F%2Fwww.example.com%2Fdp%2F141438%3Fcolor%3Dred',
    )
    const expected = 'https://www.example.com/dp/141438?color=red'

    expect(unwrapPartnerize(value)).toBe(expected)
  })

  it('should extract target behind optional segments on a merchant subdomain', () => {
    const value = new URL(
      'https://merchant.prf.hn/click/camref:1101l5pnyB/pubref:dcw-us/creativeref:1110l15401/destination:https://www.example.com/lens.html',
    )
    const expected = 'https://www.example.com/lens.html'

    expect(unwrapPartnerize(value)).toBe(expected)
  })

  it('should extract target behind a bracketed segment', () => {
    const value = new URL(
      'https://prf.hn/click/camref:1100l3BuV6/pubref:magazine-1874205/[p_id:1011l434372]/destination:https%3A%2F%2Fwww.example.com%2Ftickets%2F',
    )
    const expected = 'https://www.example.com/tickets/'

    expect(unwrapPartnerize(value)).toBe(expected)
  })

  it('should extract target when the segment colons are encoded', () => {
    const value = new URL(
      'https://prf.hn/click/camref%3A1101ljvYv/pubref%3Aalbumuuid%3D6606756D/destination%3Ahttps%3A//example.com/album/161DcuDLXP1MXOhgBIUeqy',
    )
    const expected = 'https://example.com/album/161DcuDLXP1MXOhgBIUeqy'

    expect(unwrapPartnerize(value)).toBe(expected)
  })

  it('should extract target behind a segment holding a raw url', () => {
    const value = new URL(
      'https://merchant.prf.hn/click/camref:1101l3IA8x/[subaffiliatedomain:https://example.org/blog/travel.html]/destination:https%3A%2F%2Fwww.example.com%2Fholidays',
    )
    const expected = 'https://www.example.com/holidays'

    expect(unwrapPartnerize(value)).toBe(expected)
  })

  it('should keep a raw slash of an encoded target', () => {
    const value = new URL(
      'https://merchant.prf.hn/click/camref:1011l5rSzM/destination:https%3A%2F%2Fwww.example.com%2Fl%2F%3Fsearchinfo%3DSigma%2035mm%20f/1.4%20Lens',
    )
    const expected = 'https://www.example.com/l/?searchinfo=Sigma 35mm f/1.4 Lens'

    expect(unwrapPartnerize(value)).toBe(expected)
  })

  it('should keep the query of a raw target', () => {
    const value = new URL(
      'https://prf.hn/click/camref:1100l4nWU/destination:https://www.example.com/search?q=lens&page=2',
    )
    const expected = 'https://www.example.com/search?q=lens&page=2'

    expect(unwrapPartnerize(value)).toBe(expected)
  })

  it('should drop the link query of an encoded target', () => {
    const value = new URL(
      'https://prf.hn/click/camref:1100l4nWU/destination:https%3A%2F%2Fwww.example.com%2Flens?utm_source=rss',
    )
    const expected = 'https://www.example.com/lens'

    expect(unwrapPartnerize(value)).toBe(expected)
  })

  it('should give https to a target without a scheme', () => {
    const value = 'https://prf.hn/click/camref:1100l4nWU/destination:www.example.com/lens'
    const expected = 'https://www.example.com/lens'

    expect(purifyUrl(value, { unwrappers: [unwrapPartnerize] })).toBe(expected)
  })

  it('should return undefined for a click without a destination', () => {
    const value = new URL('https://prf.hn/click/camref:1100l4nWU')

    expect(unwrapPartnerize(value)).toBeUndefined()
  })

  it('should return undefined for a short link', () => {
    const value = new URL('https://stubhub.prf.hn/l/mVRZyZV')

    expect(unwrapPartnerize(value)).toBeUndefined()
  })

  it('should return undefined for an empty destination', () => {
    const value = new URL('https://prf.hn/click/camref:1100l4nWU/destination:')

    expect(unwrapPartnerize(value)).toBeUndefined()
  })

  it('should return undefined for another path', () => {
    const value = new URL(
      'https://creative.prf.hn/source/camref:1100l4nWU/destination:https://www.example.com/',
    )

    expect(unwrapPartnerize(value)).toBeUndefined()
  })

  it('should return undefined for a segment before the path', () => {
    const value = new URL(
      'https://prf.hn/x/click/camref:1100l4nWU/destination:https://www.example.com/',
    )

    expect(unwrapPartnerize(value)).toBeUndefined()
  })

  it('should return undefined for another host', () => {
    const value = new URL(
      'https://example.com/click/camref:1100l4nWU/destination:https://example.org/',
    )

    expect(unwrapPartnerize(value)).toBeUndefined()
  })
})
