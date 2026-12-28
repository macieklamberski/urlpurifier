import { describe, expect, it } from 'bun:test'
import { unwrapOverblogImage } from './overblogImage.js'

describe('unwrapOverblogImage', () => {
  it('should extract the source', () => {
    const value = new URL(
      'https://resize.over-blog.com/400x260-ct.jpg?https://www.example.com/wp-content/uploads/2023/05/photo.jpg',
    )
    const expected = 'https://www.example.com/wp-content/uploads/2023/05/photo.jpg'

    expect(unwrapOverblogImage(value)).toBe(expected)
  })

  it('should extract the source of a link with a size alone', () => {
    const value = new URL(
      'https://resize.over-blog.com/170x170.png?https://www.example.com/photo.png',
    )
    const expected = 'https://www.example.com/photo.png'

    expect(unwrapOverblogImage(value)).toBe(expected)
  })

  it('should keep the query of the source', () => {
    const value = new URL(
      'https://resize.over-blog.com/400x260-ct.jpg?https://www.example.com/photo.jpg?width=800&v=2',
    )
    const expected = 'https://www.example.com/photo.jpg?width=800&v=2'

    expect(unwrapOverblogImage(value)).toBe(expected)
  })

  it('should return undefined without a source', () => {
    const value = new URL('https://resize.over-blog.com/400x260-ct.jpg')

    expect(unwrapOverblogImage(value)).toBeUndefined()
  })

  it('should return undefined for a source that is a path', () => {
    const value = new URL('https://resize.over-blog.com/400x260-ct.jpg?/images/photo.jpg')

    expect(unwrapOverblogImage(value)).toBeUndefined()
  })

  it('should return undefined for another path', () => {
    const value = new URL('https://resize.over-blog.com/about?https://www.example.com/photo.jpg')

    expect(unwrapOverblogImage(value)).toBeUndefined()
  })

  it('should return undefined for a blog on the same domain', () => {
    const value = new URL(
      'https://example.over-blog.com/400x260-ct.jpg?https://www.example.com/photo.jpg',
    )

    expect(unwrapOverblogImage(value)).toBeUndefined()
  })
})
