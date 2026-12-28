import { describe, expect, it } from 'bun:test'
import { unwrapMicroBlogImage } from './microBlogImage.js'

describe('unwrapMicroBlogImage', () => {
  it('should extract an unencoded source', () => {
    const value = new URL(
      'https://micro.blog/photos/400/https://cdn.uploads.micro.blog/691/2021/607c5cdeb7.jpg',
    )
    const expected = 'https://cdn.uploads.micro.blog/691/2021/607c5cdeb7.jpg'

    expect(unwrapMicroBlogImage(value)).toBe(expected)
  })

  it('should extract an encoded source', () => {
    const value = new URL(
      'https://cdn.micro.blog/photos/100x/https%3A%2F%2Fimage.tmdb.org%2Ft%2Fp%2Fw154%2FtlbERIghrQ4oofqlbF7H0K0EYnx.jpg',
    )
    const expected = 'https://image.tmdb.org/t/p/w154/tlbERIghrQ4oofqlbF7H0K0EYnx.jpg'

    expect(unwrapMicroBlogImage(value)).toBe(expected)
  })

  it('should decode the query of an encoded source', () => {
    const value = new URL(
      'https://micro.blog/photos/100x/https%3A%2F%2Fa.ltrbxd.com%2Fresized%2Ffilm-poster%2F1413235-hexed-2026.jpg%3Fv%3D89ca8f7bf6',
    )
    const expected = 'https://a.ltrbxd.com/resized/film-poster/1413235-hexed-2026.jpg?v=89ca8f7bf6'

    expect(unwrapMicroBlogImage(value)).toBe(expected)
  })

  it('should return undefined for another path', () => {
    const value = new URL(
      'https://micro.blog/about/400/https://cdn.uploads.micro.blog/691/2021/607c5cdeb7.jpg',
    )

    expect(unwrapMicroBlogImage(value)).toBeUndefined()
  })
})
