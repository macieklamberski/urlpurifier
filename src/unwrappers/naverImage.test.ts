import { describe, expect, it } from 'bun:test'
import { unwrapNaverImage } from './naverImage.js'

describe('unwrapNaverImage', () => {
  it('should extract the source of a search result', () => {
    const value = new URL(
      'https://search.pstatic.net/common/?src=https%3A%2F%2Fimgnews.pstatic.net%2Fimage%2Forigin%2F018%2F2020%2F10%2F02%2F4750267.jpg&type=ofullfill80_80_q75_re2',
    )
    const expected = 'https://imgnews.pstatic.net/image/origin/018/2020/10/02/4750267.jpg'

    expect(unwrapNaverImage(value)).toBe(expected)
  })

  it('should extract the source without a trailing slash', () => {
    const value = new URL(
      'https://search.pstatic.net/common?quality=75&direct=true&src=https%3A%2F%2Fmovie-phinf.pstatic.net%2F20180827_60%2F1535335594167H1DAN_JPEG%2Fmovie_image.jpg',
    )
    const expected =
      'https://movie-phinf.pstatic.net/20180827_60/1535335594167H1DAN_JPEG/movie_image.jpg'

    expect(unwrapNaverImage(value)).toBe(expected)
  })

  it('should extract the source of a post image', () => {
    const value = new URL(
      'https://dthumb-phinf.pstatic.net/?src=https%3A%2F%2Fexample.com%2Fphoto.jpg&type=w740',
    )
    const expected = 'https://example.com/photo.jpg'

    expect(unwrapNaverImage(value)).toBe(expected)
  })

  it('should drop the link fragment', () => {
    const value = new URL(
      'https://search.pstatic.net/common/?src=https%3A%2F%2Fimgnews.pstatic.net%2Fimage%2Forigin%2F018%2F2020%2F10%2F02%2F4750267.jpg&type=ofullfill80_80_q75_re2#top',
    )
    const expected = 'https://imgnews.pstatic.net/image/origin/018/2020/10/02/4750267.jpg'

    expect(unwrapNaverImage(value)).toBe(expected)
  })

  it('should return undefined without a source', () => {
    const value = new URL('https://search.pstatic.net/common/?type=sc960_832')

    expect(unwrapNaverImage(value)).toBeUndefined()
  })

  it('should return undefined for another path', () => {
    const value = new URL(
      'https://search.pstatic.net/other/?src=https%3A%2F%2Fexample.com%2Fphoto.jpg',
    )

    expect(unwrapNaverImage(value)).toBeUndefined()
  })

  it('should return undefined on another host', () => {
    const value = new URL('https://example.org/common/?src=https%3A%2F%2Fexample.com%2Fphoto.jpg')

    expect(unwrapNaverImage(value)).toBeUndefined()
  })
})
