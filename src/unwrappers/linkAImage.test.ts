import { describe, expect, it } from 'bun:test'
import { unwrapLinkAImage } from './linkAImage.js'

describe('unwrapLinkAImage', () => {
  it('should extract the banner image from banner_url param', () => {
    const value = new URL(
      'https://imps.link-ag.net/imp_product_link/196651/0055575a?banner_url=https://example.com/contents/thumb/s/W8100085637661.jpg?1601027255000',
    )
    const expected = 'https://example.com/contents/thumb/s/W8100085637661.jpg?1601027255000'

    expect(unwrapLinkAImage(value)).toBe(expected)
  })

  it('should extract the banner image with a trailing slash on the path', () => {
    const value = new URL(
      'https://imps.link-ag.net/imp_product_link/eb597f/24e91216/?banner_url=https://example.com/a.jpg',
    )
    const expected = 'https://example.com/a.jpg'

    expect(unwrapLinkAImage(value)).toBe(expected)
  })

  it('should return undefined for another path on imps.link-ag.net', () => {
    const value = new URL(
      'https://imps.link-ag.net/imp/ed473f/b6ca063e?banner_url=https://example.com/a.jpg',
    )

    expect(unwrapLinkAImage(value)).toBeUndefined()
  })

  it('should drop the link fragment', () => {
    const value = new URL(
      'https://imps.link-ag.net/imp_product_link/eb597f/24e91216?banner_url=https://example.com/a.jpg#top',
    )
    const expected = 'https://example.com/a.jpg'

    expect(unwrapLinkAImage(value)).toBe(expected)
  })
})
