import { describe, expect, it } from 'bun:test'
import { unwrapTaringaImage } from './taringaImage.js'

describe('unwrapTaringaImage', () => {
  it('should extract the source', () => {
    const value = new URL(
      'https://ugc.kn3.net/i/origin/http://2.bp.blogspot.com/--jGs37s1PlI/TtPTQTG-I2I/AAAAAAAAAFU/CpSepq1zGEA/s320/bigbang_bigcrunch.jpg',
    )
    const expected =
      'http://2.bp.blogspot.com/--jGs37s1PlI/TtPTQTG-I2I/AAAAAAAAAFU/CpSepq1zGEA/s320/bigbang_bigcrunch.jpg'

    expect(unwrapTaringaImage(value)).toBe(expected)
  })

  it('should return undefined for a link outside the image path', () => {
    const value = new URL('https://ugc.kn3.net/s/https:/https://example.com/guest-posts/')

    expect(unwrapTaringaImage(value)).toBeUndefined()
  })
})
