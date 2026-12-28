import { describe, expect, it } from 'bun:test'
import { unwrapHatenaImage } from './hatenaImage.js'

describe('unwrapHatenaImage', () => {
  it('should keep a literal %25 in the source as written', () => {
    const value = new URL(
      'https://cdn.image.st-hatena.com/image/scale/abc/x/https://cdn.example.com/a%2520b.png',
    )
    const expected = 'https://cdn.example.com/a%2520b.png'

    expect(unwrapHatenaImage(value)).toBe(expected)
  })

  it('should extract an unencoded source', () => {
    const value = new URL(
      'https://cdn.image.st-hatena.com/image/scale/abc/width=1300/https://cdn.example.com/photo.jpg',
    )
    const expected = 'https://cdn.example.com/photo.jpg'

    expect(unwrapHatenaImage(value)).toBe(expected)
  })

  it('should extract an encoded source', () => {
    const value = new URL(
      'https://cdn.image.st-hatena.com/image/scale/abc/width=1300/https%3A%2F%2Fcdn.example.com%2Fphoto.jpg',
    )
    const expected = 'https://cdn.example.com/photo.jpg'

    expect(unwrapHatenaImage(value)).toBe(expected)
  })

  it('should extract the source of a Hatena Bookmark thumbnail', () => {
    const value = new URL(
      'https://cdn-ak-scissors.b.st-hatena.com/image/square/936c3632d6363449725ce621170528b51a360d44/backend=imagemagick;height=90;version=1;width=120/https%3A%2F%2Fcdn.example.com%2Fassets%2FOGP.png',
    )
    const expected = 'https://cdn.example.com/assets/OGP.png'

    expect(unwrapHatenaImage(value)).toBe(expected)
  })

  it('should drop the query of the link after an encoded source', () => {
    const value = new URL(
      'https://cdn.image.st-hatena.com/image/scale/abc/width=1300/https%3A%2F%2Fcdn.example.com%2Fphoto.jpg?resize=640%2C360',
    )
    const expected = 'https://cdn.example.com/photo.jpg'

    expect(unwrapHatenaImage(value)).toBe(expected)
  })

  it('should keep the query of the source', () => {
    const value = new URL(
      'https://cdn.image.st-hatena.com/image/scale/abc/width=1300/https://cdn.example.com/photo.jpg?v=2',
    )
    const expected = 'https://cdn.example.com/photo.jpg?v=2'

    expect(unwrapHatenaImage(value)).toBe(expected)
  })

  it('should return undefined for a path without a source', () => {
    const value = new URL(
      'https://cdn.image.st-hatena.com/image/scale/abc/width=1300/fotolife/photo.jpg',
    )

    expect(unwrapHatenaImage(value)).toBeUndefined()
  })

  it('should return undefined for another host', () => {
    const value = new URL(
      'https://cdn.example.com/image/scale/abc/width=1300/https://cdn.example.com/photo.jpg',
    )

    expect(unwrapHatenaImage(value)).toBeUndefined()
  })

  it('should drop the link fragment', () => {
    const value = new URL(
      'https://cdn.image.st-hatena.com/image/scale/abc/x/https://cdn.example.com/photo.jpg#top',
    )
    const expected = 'https://cdn.example.com/photo.jpg'

    expect(unwrapHatenaImage(value)).toBe(expected)
  })

  it('should decode a source encoded twice', () => {
    const value = new URL(
      'https://cdn.image.st-hatena.com/image/scale/abc/x/https%253A%252F%252Fcdn.example.com%252Fphoto.png',
    )
    const expected = 'https://cdn.example.com/photo.png'

    expect(unwrapHatenaImage(value)).toBe(expected)
  })
})
