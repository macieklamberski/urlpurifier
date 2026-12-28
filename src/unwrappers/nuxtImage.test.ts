import { describe, expect, it } from 'bun:test'
import { unwrapNuxtImage } from './nuxtImage.js'

describe('unwrapNuxtImage', () => {
  it('should extract the source', () => {
    const value = new URL(
      'https://example.com/_ipx/f_webp,q_85/https://cdn.example.com/assets/12548904-842b-4f38-ac26-7a6cb4dc54ef',
    )
    const expected = 'https://cdn.example.com/assets/12548904-842b-4f38-ac26-7a6cb4dc54ef'

    expect(unwrapNuxtImage(value)).toBe(expected)
  })

  it('should drop the link fragment', () => {
    const value = new URL(
      'https://example.com/_ipx/f_webp,q_85/https://cdn.example.com/assets/12548904-842b-4f38-ac26-7a6cb4dc54ef#top',
    )
    const expected = 'https://cdn.example.com/assets/12548904-842b-4f38-ac26-7a6cb4dc54ef'

    expect(unwrapNuxtImage(value)).toBe(expected)
  })

  it('should decode the query of the source', () => {
    const value = new URL(
      'https://example.com/_ipx/f_webp&s_1536x864/https://cdn.example.com/stories/2026/06/30/photo.jpeg%3Fv=1782809294',
    )
    const expected = 'https://cdn.example.com/stories/2026/06/30/photo.jpeg?v=1782809294'

    expect(unwrapNuxtImage(value)).toBe(expected)
  })

  it('should extract an encoded source and drop the query of the link', () => {
    const value = new URL(
      'https://example.com/_ipx/w_640,q_75/https%3A%2F%2Fcdn.example.com%2Fphoto.jpg?url=https%3A%2F%2Fcdn.example.com%2Fphoto.jpg&w=640',
    )
    const expected = 'https://cdn.example.com/photo.jpg'

    expect(unwrapNuxtImage(value)).toBe(expected)
  })

  it('should keep the query of the link after a raw source', () => {
    const value = new URL('https://example.com/_ipx/w_640/https://cdn.example.com/photo.jpg?v=2')
    const expected = 'https://cdn.example.com/photo.jpg?v=2'

    expect(unwrapNuxtImage(value)).toBe(expected)
  })

  it('should extract the source on a site with a base path', () => {
    const value = new URL('https://example.com/docs/_ipx/w_640/https://cdn.example.com/photo.jpg')
    const expected = 'https://cdn.example.com/photo.jpg'

    expect(unwrapNuxtImage(value)).toBe(expected)
  })

  it('should return undefined for another path', () => {
    const value = new URL('https://example.com/ipx/w_640/https://cdn.example.com/photo.jpg')

    expect(unwrapNuxtImage(value)).toBeUndefined()
  })

  it('should return undefined for a source that is a path', () => {
    const value = new URL('https://example.com/_ipx/w_1280/assets/photo.png')

    expect(unwrapNuxtImage(value)).toBeUndefined()
  })

  it('should return undefined for a source without a host', () => {
    const value = new URL('https://example.com/_ipx/w_1280/https://photo')

    expect(unwrapNuxtImage(value)).toBeUndefined()
  })
})
