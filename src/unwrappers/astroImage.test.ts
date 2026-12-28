import { describe, expect, it } from 'bun:test'
import { unwrapAstroImage } from './astroImage.js'

describe('unwrapAstroImage', () => {
  it('should extract the source', () => {
    const value = new URL(
      'https://example.com/_image?href=https%3A%2F%2Fcdn.example.com%2Fog%2Fdefault.jpg&w=600&h=315&f=webp',
    )
    const expected = 'https://cdn.example.com/og/default.jpg'

    expect(unwrapAstroImage(value)).toBe(expected)
  })

  it('should drop the link fragment', () => {
    const value = new URL(
      'https://example.com/_image?href=https%3A%2F%2Fcdn.example.com%2Fog%2Fdefault.jpg&w=600&h=315&f=webp#top',
    )
    const expected = 'https://cdn.example.com/og/default.jpg'

    expect(unwrapAstroImage(value)).toBe(expected)
  })

  it('should extract the source on a site with a base path', () => {
    const value = new URL(
      'https://example.com/docs/_image?href=https%3A%2F%2Fcdn.example.com%2Fphoto.jpg&w=600',
    )
    const expected = 'https://cdn.example.com/photo.jpg'

    expect(unwrapAstroImage(value)).toBe(expected)
  })

  it('should return undefined without a source', () => {
    const value = new URL('https://example.com/_image?w=600')

    expect(unwrapAstroImage(value)).toBeUndefined()
  })

  it('should return undefined for another path', () => {
    const value = new URL('https://example.com/image?href=https%3A%2F%2Fexample.com%2Fphoto.jpg')

    expect(unwrapAstroImage(value)).toBeUndefined()
  })

  it('should return undefined for a source that is a path', () => {
    const value = new URL('https://example.com/_image?href=%2F_astro%2Fphoto.hash.jpg&w=600&f=webp')

    expect(unwrapAstroImage(value)).toBeUndefined()
  })
})
