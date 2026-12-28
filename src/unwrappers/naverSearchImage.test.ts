import { describe, expect, it } from 'bun:test'
import { unwrapNaverSearchImage } from './naverSearchImage.js'

describe('unwrapNaverSearchImage', () => {
  it('should extract the source', () => {
    const value = new URL(
      'https://s.search.naver.com/imagesearch/instant/http%3A%2F%2Fexample.com%2FQ36_Iron.jpg',
    )
    const expected = 'http://example.com/Q36_Iron.jpg'

    expect(unwrapNaverSearchImage(value)).toBe(expected)
  })

  it('should drop the link fragment', () => {
    const value = new URL(
      'https://s.search.naver.com/imagesearch/instant/http%3A%2F%2Fexample.com%2FQ36_Iron.jpg#top',
    )
    const expected = 'http://example.com/Q36_Iron.jpg'

    expect(unwrapNaverSearchImage(value)).toBe(expected)
  })

  it('should return undefined for another path', () => {
    const value = new URL(
      'https://s.search.naver.com/imagesearch/other/https%3A%2F%2Fexample.com%2Fphoto.jpg',
    )

    expect(unwrapNaverSearchImage(value)).toBeUndefined()
  })

  it('should return undefined on another host', () => {
    const value = new URL(
      'https://example.org/imagesearch/instant/https%3A%2F%2Fexample.com%2Fphoto.jpg',
    )

    expect(unwrapNaverSearchImage(value)).toBeUndefined()
  })

  it('should return undefined for a path that names no url', () => {
    const value = new URL('https://s.search.naver.com/imagesearch/instant/photo.jpg')

    expect(unwrapNaverSearchImage(value)).toBeUndefined()
  })
})
