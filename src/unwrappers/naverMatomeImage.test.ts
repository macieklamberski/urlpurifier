import { describe, expect, it } from 'bun:test'
import { unwrapNaverMatomeImage } from './naverMatomeImage.js'

describe('unwrapNaverMatomeImage', () => {
  it('should extract the source', () => {
    const value = new URL(
      'https://rr.img.naver.jp/mig?src=https%3A%2F%2Fc2.staticflickr.com%2F4%2F3607%2F3378513127_da9b342c43.jpg&twidth=1000&theight=0&qlt=80&res_format=jpg&op=r',
    )
    const expected = 'https://c2.staticflickr.com/4/3607/3378513127_da9b342c43.jpg'

    expect(unwrapNaverMatomeImage(value)).toBe(expected)
  })

  it('should extract the source on rr.img1.naver.jp', () => {
    const value = new URL(
      'https://rr.img1.naver.jp/mig?src=http%3A%2F%2Fexample.com%2Fphoto.jpg&twidth=280&theight=0&qlt=80&res_format=jpg&op=r',
    )
    const expected = 'http://example.com/photo.jpg'

    expect(unwrapNaverMatomeImage(value)).toBe(expected)
  })

  it('should drop the link fragment', () => {
    const value = new URL(
      'https://rr.img.naver.jp/mig?src=https%3A%2F%2Fc2.staticflickr.com%2F4%2F3607%2F3378513127_da9b342c43.jpg&twidth=1000&theight=0&qlt=80&res_format=jpg&op=r#top',
    )
    const expected = 'https://c2.staticflickr.com/4/3607/3378513127_da9b342c43.jpg'

    expect(unwrapNaverMatomeImage(value)).toBe(expected)
  })

  it('should return undefined without a source', () => {
    const value = new URL('https://rr.img.naver.jp/mig?twidth=1000')

    expect(unwrapNaverMatomeImage(value)).toBeUndefined()
  })

  it('should return undefined for another path', () => {
    const value = new URL('https://rr.img.naver.jp/other?src=https%3A%2F%2Fexample.com%2Fphoto.jpg')

    expect(unwrapNaverMatomeImage(value)).toBeUndefined()
  })

  it('should return undefined on another host', () => {
    const value = new URL('https://example.org/mig?src=https%3A%2F%2Fexample.com%2Fphoto.jpg')

    expect(unwrapNaverMatomeImage(value)).toBeUndefined()
  })
})
