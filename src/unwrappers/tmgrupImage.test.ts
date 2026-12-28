import { describe, expect, it } from 'bun:test'
import { unwrapTmgrupImage } from './tmgrupImage.js'

describe('unwrapTmgrupImage', () => {
  it('should extract the source', () => {
    const value = new URL(
      'https://iasbh.tmgrup.com.tr/f9d1e9/0/0/0/0/0/0?u=https://isbh.tmgrup.com.tr/sb/album/2025/04/04/1743737747324.jpg&mw=752&mh=700&l=1',
    )
    const expected = 'https://isbh.tmgrup.com.tr/sb/album/2025/04/04/1743737747324.jpg'

    expect(unwrapTmgrupImage(value)).toBe(expected)
  })

  it('should extract an encoded source', () => {
    const value = new URL(
      'https://iatkv.tmgrup.com.tr/570810/1200/675/0/83/800/533?u=https%3a%2f%2fitkv.tmgrup.com.tr%2f2026%2f06%2f30%2fphoto.jpg',
    )
    const expected = 'https://itkv.tmgrup.com.tr/2026/06/30/photo.jpg'

    expect(unwrapTmgrupImage(value)).toBe(expected)
  })

  it('should extract a source on a subdomain of another site', () => {
    const value = new URL(
      'https://iaexample.tmgrup.com.tr/f9d1e9/0/0/0/0/0/0?u=https://isbh.tmgrup.com.tr/sb/album/2025/04/04/1743737747324.jpg&mw=752&mh=700&l=1',
    )
    const expected = 'https://isbh.tmgrup.com.tr/sb/album/2025/04/04/1743737747324.jpg'

    expect(unwrapTmgrupImage(value)).toBe(expected)
  })

  it('should return undefined for another path', () => {
    const value = new URL(
      'https://iasbh.tmgrup.com.tr/album/2025?u=https://isbh.tmgrup.com.tr/sb/album/2025/04/04/1743737747324.jpg',
    )

    expect(unwrapTmgrupImage(value)).toBeUndefined()
  })

  it('should return undefined for a path that only ends in the resizer path', () => {
    const value = new URL(
      'https://iasbh.tmgrup.com.tr/x/f9d1e9/0/0/0/0/0/0?u=https://isbh.tmgrup.com.tr/sb/album/2025/04/04/1743737747324.jpg',
    )

    expect(unwrapTmgrupImage(value)).toBeUndefined()
  })

  it('should return undefined for a path past the sizes', () => {
    const value = new URL(
      'https://iasbh.tmgrup.com.tr/f9d1e9/0/0/0/0/0/0/extra?u=https://isbh.tmgrup.com.tr/sb/album/2025/04/04/1743737747324.jpg',
    )

    expect(unwrapTmgrupImage(value)).toBeUndefined()
  })
})
