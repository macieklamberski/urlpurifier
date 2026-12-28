import { describe, expect, it } from 'bun:test'
import { unwrapLadbibleImage } from './ladbibleImage.js'

describe('unwrapLadbibleImage', () => {
  it('should extract the source', () => {
    const value = new URL(
      'https://images.ladbible.com/resize?type=webp&quality=70&width=1200&fit=contain&gravity=auto&url=https://s3-images.ladbible.com/s3/content/46c3b71161c1ee79dc4dd9379c5e4b2d.png',
    )
    const expected =
      'https://s3-images.ladbible.com/s3/content/46c3b71161c1ee79dc4dd9379c5e4b2d.png'

    expect(unwrapLadbibleImage(value)).toBe(expected)
  })

  it('should drop the link fragment', () => {
    const value = new URL(
      'https://images.ladbible.com/resize?type=webp&quality=70&width=1200&fit=contain&gravity=auto&url=https://s3-images.ladbible.com/s3/content/46c3b71161c1ee79dc4dd9379c5e4b2d.png#top',
    )
    const expected =
      'https://s3-images.ladbible.com/s3/content/46c3b71161c1ee79dc4dd9379c5e4b2d.png'

    expect(unwrapLadbibleImage(value)).toBe(expected)
  })

  it('should return undefined without a source', () => {
    const value = new URL('https://images.ladbible.com/resize?type=webp')

    expect(unwrapLadbibleImage(value)).toBeUndefined()
  })

  it('should return undefined for another path', () => {
    const value = new URL(
      'https://images.ladbible.com/other?url=https%3A%2F%2Fexample.com%2Fphoto.jpg',
    )

    expect(unwrapLadbibleImage(value)).toBeUndefined()
  })

  it('should return undefined on another host', () => {
    const value = new URL('https://example.org/resize?url=https%3A%2F%2Fexample.com%2Fphoto.jpg')

    expect(unwrapLadbibleImage(value)).toBeUndefined()
  })
})
