import { describe, expect, it } from 'bun:test'
import { unwrapSidearmImage } from './sidearmImage.js'

describe('unwrapSidearmImage', () => {
  it('should extract the source of a resized image', () => {
    const value = new URL(
      'https://images.sidearmdev.com/resize?url=https%3A%2F%2Fdxbhsrqyrr690.cloudfront.net%2Fsidearm.nextgen.sites%2Fexample.com%2Fimages%2F2024%2F2%2F27%2FIMG_7268.jpg&width=1600&type=jpeg',
    )
    const expected =
      'https://dxbhsrqyrr690.cloudfront.net/sidearm.nextgen.sites/example.com/images/2024/2/27/IMG_7268.jpg'

    expect(unwrapSidearmImage(value)).toBe(expected)
  })

  it('should extract the source of a fitted image', () => {
    const value = new URL(
      'https://images.sidearmdev.com/fit?url=https%3a%2f%2fdxbhsrqyrr690.cloudfront.net%2fsidearm.nextgen.sites%2fexample.com%2fimages%2f2025%2f3%2f4%2f11_8_2024-110.jpg&height=450&width=800&type=jpeg',
    )
    const expected =
      'https://dxbhsrqyrr690.cloudfront.net/sidearm.nextgen.sites/example.com/images/2025/3/4/11_8_2024-110.jpg'

    expect(unwrapSidearmImage(value)).toBe(expected)
  })

  it('should extract the source of a converted image', () => {
    const value = new URL(
      'https://images.sidearmdev.com/convert?url=https%3a%2f%2fdxbhsrqyrr690.cloudfront.net%2fsidearm.nextgen.sites%2fexample.com%2fimages%2flogos%2fsite%2fsite.png&type=jpeg',
    )
    const expected =
      'https://dxbhsrqyrr690.cloudfront.net/sidearm.nextgen.sites/example.com/images/logos/site/site.png'

    expect(unwrapSidearmImage(value)).toBe(expected)
  })

  it('should drop the link fragment', () => {
    const value = new URL(
      'https://images.sidearmdev.com/resize?url=https%3A%2F%2Fdxbhsrqyrr690.cloudfront.net%2Fsidearm.nextgen.sites%2Fexample.com%2Fimages%2F2024%2F2%2F27%2FIMG_7268.jpg&width=1600&type=jpeg#top',
    )
    const expected =
      'https://dxbhsrqyrr690.cloudfront.net/sidearm.nextgen.sites/example.com/images/2024/2/27/IMG_7268.jpg'

    expect(unwrapSidearmImage(value)).toBe(expected)
  })

  it('should return undefined without a source', () => {
    const value = new URL('https://images.sidearmdev.com/resize?width=1600')

    expect(unwrapSidearmImage(value)).toBeUndefined()
  })

  it('should return undefined for another path', () => {
    const value = new URL(
      'https://images.sidearmdev.com/other?url=https%3A%2F%2Fexample.com%2Fphoto.jpg',
    )

    expect(unwrapSidearmImage(value)).toBeUndefined()
  })

  it('should return undefined on another host', () => {
    const value = new URL('https://example.org/resize?url=https%3A%2F%2Fexample.com%2Fphoto.jpg')

    expect(unwrapSidearmImage(value)).toBeUndefined()
  })
})
