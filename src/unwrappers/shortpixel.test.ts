import { describe, expect, it } from 'bun:test'
import { unwrapShortpixel } from './shortpixel.js'

describe('unwrapShortpixel', () => {
  it('should extract the source of a client path', () => {
    const value = new URL(
      'https://cdn.shortpixel.ai/client/q_lossy,ret_wait/https://example.com/wp-content/uploads/2018/03/photo-32.jpg',
    )
    const expected = 'https://example.com/wp-content/uploads/2018/03/photo-32.jpg'

    expect(unwrapShortpixel(value)).toBe(expected)
  })

  it('should extract the source of a client2 path', () => {
    const value = new URL(
      'https://cdn.shortpixel.ai/client2/q_lossy,ret_img,w_700/https://www.example.com/wp-content/uploads/2016/08/photo.jpg',
    )
    const expected = 'https://www.example.com/wp-content/uploads/2016/08/photo.jpg'

    expect(unwrapShortpixel(value)).toBe(expected)
  })

  it('should extract the source of a spai path', () => {
    const value = new URL(
      'https://cdn.shortpixel.ai/spai/w_658+q_lossy+ret_img/https://example.com/wp-content/uploads/2020/06/Screenshot-2020-06-17-at-16.34.12.png',
    )
    const expected =
      'https://example.com/wp-content/uploads/2020/06/Screenshot-2020-06-17-at-16.34.12.png'

    expect(unwrapShortpixel(value)).toBe(expected)
  })

  it('should extract the source of a stsp path', () => {
    const value = new URL(
      'https://cdn.shortpixel.ai/stsp/to_webp,q_lossy,ret_img/https://example.com/wp-content/uploads/2026/10/photo-32x32.png',
    )
    const expected = 'https://example.com/wp-content/uploads/2026/10/photo-32x32.png'

    expect(unwrapShortpixel(value)).toBe(expected)
  })

  it('should keep the query of the source', () => {
    const value = new URL(
      'https://cdn.shortpixel.ai/stsp/to_webp,q_lossy,ret_img/https://example.com/photo.jpg?w=739',
    )
    const expected = 'https://example.com/photo.jpg?w=739'

    expect(unwrapShortpixel(value)).toBe(expected)
  })

  it('should return undefined for another path', () => {
    const value = new URL(
      'https://cdn.shortpixel.ai/assets/js/bundles/https://example.com/photo.jpg',
    )

    expect(unwrapShortpixel(value)).toBeUndefined()
  })

  it('should return undefined without a source', () => {
    const value = new URL('https://cdn.shortpixel.ai/client/q_lossy,ret_wait/photo.jpg')

    expect(unwrapShortpixel(value)).toBeUndefined()
  })
})
