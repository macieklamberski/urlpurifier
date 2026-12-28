import { describe, expect, it } from 'bun:test'
import { unwrapVercelImage } from './vercelImage.js'

describe('unwrapVercelImage', () => {
  it('should extract the source with its query', () => {
    const value = new URL(
      'https://example.com/_vercel/image?url=https%3A%2F%2Fimages.prismic.io%2Fz3ro%2FZ4aCm5bqstJ99cE-_HeroImage.jpg%3Fauto%3Dformat%2Ccompress%26q%3D100%26w%3D1880&w=1880&q=100',
    )
    const expected =
      'https://images.prismic.io/z3ro/Z4aCm5bqstJ99cE-_HeroImage.jpg?auto=format,compress&q=100&w=1880'

    expect(unwrapVercelImage(value)).toBe(expected)
  })

  it('should drop the link fragment', () => {
    const value = new URL(
      'https://example.com/_vercel/image?url=https%3A%2F%2Fimages.prismic.io%2Fz3ro%2FZ4aCm5bqstJ99cE-_HeroImage.jpg%3Fauto%3Dformat%2Ccompress%26q%3D100%26w%3D1880&w=1880&q=100#top',
    )
    const expected =
      'https://images.prismic.io/z3ro/Z4aCm5bqstJ99cE-_HeroImage.jpg?auto=format,compress&q=100&w=1880'

    expect(unwrapVercelImage(value)).toBe(expected)
  })

  it('should return undefined without a source', () => {
    const value = new URL('https://example.com/_vercel/image?w=1880')

    expect(unwrapVercelImage(value)).toBeUndefined()
  })

  it('should return undefined for another path', () => {
    const value = new URL(
      'https://example.com/_vercel/insights?url=https%3A%2F%2Fexample.com%2Fphoto.jpg',
    )

    expect(unwrapVercelImage(value)).toBeUndefined()
  })

  it('should return undefined for a source that is a path', () => {
    const value = new URL('https://example.com/_vercel/image?url=%2Fphoto.jpg&w=640&q=100')

    expect(unwrapVercelImage(value)).toBeUndefined()
  })
})
