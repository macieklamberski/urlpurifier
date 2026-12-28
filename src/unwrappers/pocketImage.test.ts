import { describe, expect, it } from 'bun:test'
import { unwrapPocketImage } from './pocketImage.js'

describe('unwrapPocketImage', () => {
  it('should extract the source after filters without a size', () => {
    const value = new URL(
      'https://pocket-image-cache.com//filters:no_upscale()/https%3A%2F%2Fpbs.twimg.com%2Fmedia%2FC_ANS4kWsAAhF0x.jpg',
    )
    const expected = 'https://pbs.twimg.com/media/C_ANS4kWsAAhF0x.jpg'

    expect(unwrapPocketImage(value)).toBe(expected)
  })

  it('should extract the source after a size and filters', () => {
    const value = new URL(
      'https://pocket-image-cache.com/1200x/filters:format(jpg):extract_focal()/https%3A%2F%2Fpbs.twimg.com%2Fmedia%2FC_ANS4kWsAAhF0x.jpg',
    )
    const expected = 'https://pbs.twimg.com/media/C_ANS4kWsAAhF0x.jpg'

    expect(unwrapPocketImage(value)).toBe(expected)
  })

  it('should extract the source of a direct link', () => {
    const value = new URL(
      'https://pocket-image-cache.com/direct?resize=w2000&url=https%3A%2F%2Fpbs.twimg.com%2Fmedia%2FC_ANS4kWsAAhF0x.jpg',
    )
    const expected = 'https://pbs.twimg.com/media/C_ANS4kWsAAhF0x.jpg'

    expect(unwrapPocketImage(value)).toBe(expected)
  })

  it('should return undefined for another path', () => {
    const value = new URL(
      'https://pocket-image-cache.com/status?url=https%3A%2F%2Fpbs.twimg.com%2Fmedia%2FC_ANS4kWsAAhF0x.jpg',
    )

    expect(unwrapPocketImage(value)).toBeUndefined()
  })
})
