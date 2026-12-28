import { describe, expect, it } from 'bun:test'
import { unwrapSeesaaAffiliate } from './seesaaAffiliate.js'

describe('unwrapSeesaaAffiliate', () => {
  it('should extract the target', () => {
    const value = new URL(
      'http://www.seesaa.jp/afr.pl?affiliate_id=82844&url=http://example.seesaa.net/shop/goods/SV88042651.html',
    )
    const expected = 'http://example.seesaa.net/shop/goods/SV88042651.html'

    expect(unwrapSeesaaAffiliate(value)).toBe(expected)
  })

  it('should return undefined without a target', () => {
    const value = new URL('http://www.seesaa.jp/afr.pl?affiliate_id=82844')

    expect(unwrapSeesaaAffiliate(value)).toBeUndefined()
  })

  it('should return undefined for another path', () => {
    const value = new URL('http://www.seesaa.jp/search.pl?url=http://example.seesaa.net/')

    expect(unwrapSeesaaAffiliate(value)).toBeUndefined()
  })
})
