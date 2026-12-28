import { describe, expect, it } from 'bun:test'
import { unwrapNetlifyImage } from './netlifyImage.js'

describe('unwrapNetlifyImage', () => {
  it('should extract the source', () => {
    const value = new URL(
      'https://example.com/.netlify/images?url=https%3A%2F%2Fcdn.example.com%2F2025%2F09%2F17%2Fphoto.webp&w=480&q=75',
    )
    const expected = 'https://cdn.example.com/2025/09/17/photo.webp'

    expect(unwrapNetlifyImage(value)).toBe(expected)
  })

  it('should extract an unencoded source', () => {
    const value = new URL(
      'https://example.com/.netlify/images?url=https://cdn.example.com/file/photo.png?&w=100',
    )
    const expected = 'https://cdn.example.com/file/photo.png?'

    expect(unwrapNetlifyImage(value)).toBe(expected)
  })

  it('should drop the link fragment', () => {
    const value = new URL(
      'https://example.com/.netlify/images?url=https%3A%2F%2Fcdn.example.com%2F2025%2F09%2F17%2Fphoto.webp&w=480&q=75#top',
    )
    const expected = 'https://cdn.example.com/2025/09/17/photo.webp'

    expect(unwrapNetlifyImage(value)).toBe(expected)
  })

  it('should return undefined without a source', () => {
    const value = new URL('https://example.com/.netlify/images')

    expect(unwrapNetlifyImage(value)).toBeUndefined()
  })

  it('should return undefined for another path', () => {
    const value = new URL(
      'https://example.com/.netlify/functions?url=https%3A%2F%2Fexample.com%2Fphoto.jpg',
    )

    expect(unwrapNetlifyImage(value)).toBeUndefined()
  })

  it('should return undefined for a source that is a path', () => {
    const value = new URL('https://example.com/.netlify/images?url=%2Fphoto.jpg&w=480')

    expect(unwrapNetlifyImage(value)).toBeUndefined()
  })
})
