import { describe, expect, it } from 'bun:test'
import { unwrapMixShare } from './mixShare.js'

describe('unwrapMixShare', () => {
  it('should extract the page', () => {
    const value = new URL(
      'https://mix.com/mixit?url=https%3A%2F%2Fwww.example.com%2Fprincess-cruises%2F',
    )
    const expected = 'https://www.example.com/princess-cruises/'

    expect(unwrapMixShare(value)).toBe(expected)
  })

  it('should extract a page with a query of its own', () => {
    const value = new URL(
      'https://mix.com/mixit?url=https%3A%2F%2Fwww.example.com%2F2019%2F07%2F26%2Fblood-black-lace%2Ffeed%2F%3Fwithoutcomments%3D1',
    )
    const expected = 'https://www.example.com/2019/07/26/blood-black-lace/feed/?withoutcomments=1'

    expect(unwrapMixShare(value)).toBe(expected)
  })

  it('should return undefined for a link without a page', () => {
    const value = new URL('https://mix.com/mixit')

    expect(unwrapMixShare(value)).toBeUndefined()
  })

  it('should return undefined for another path on the host', () => {
    const value = new URL('https://mix.com/discover?url=http%3A%2F%2Fwww.example.com%2F')

    expect(unwrapMixShare(value)).toBeUndefined()
  })

  it('should return undefined for the shape on another host', () => {
    const value = new URL('https://www.example.org/mixit?url=http%3A%2F%2Fwww.example.com%2F')

    expect(unwrapMixShare(value)).toBeUndefined()
  })
})
