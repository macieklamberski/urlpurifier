import { describe, expect, it } from 'bun:test'
import { unwrapStaticallyImage } from './staticallyImage.js'

describe('unwrapStaticallyImage', () => {
  it('should extract the source', () => {
    const value = new URL(
      'https://cdn.statically.io/img/www.example.com/wp-content/uploads/2021/03/photo.jpg',
    )
    const expected = 'www.example.com/wp-content/uploads/2021/03/photo.jpg'

    expect(unwrapStaticallyImage(value)).toBe(expected)
  })

  it('should extract the source after an option', () => {
    const value = new URL(
      'https://cdn.statically.io/img/www.example.com/f=auto/wp-content/uploads/2021/03/photo.jpg',
    )
    const expected = 'www.example.com/wp-content/uploads/2021/03/photo.jpg'

    expect(unwrapStaticallyImage(value)).toBe(expected)
  })

  it('should extract the source after options with an encoded comma', () => {
    const value = new URL(
      'https://cdn.statically.io/img/www.example.com/f=auto%2Cq=72/wp-content/uploads/2021/03/photo.jpg',
    )
    const expected = 'www.example.com/wp-content/uploads/2021/03/photo.jpg'

    expect(unwrapStaticallyImage(value)).toBe(expected)
  })

  it('should drop the options in the query', () => {
    const value = new URL(
      'https://cdn.statically.io/img/www.example.com/wp-content/uploads/2021/03/photo.jpg?quality=100&f=auto',
    )
    const expected = 'www.example.com/wp-content/uploads/2021/03/photo.jpg'

    expect(unwrapStaticallyImage(value)).toBe(expected)
  })

  it('should return undefined for a host with no path', () => {
    const value = new URL('https://cdn.statically.io/img/www.example.com/')

    expect(unwrapStaticallyImage(value)).toBeUndefined()
  })

  it('should return undefined for a file of a repository', () => {
    const value = new URL('https://cdn.statically.io/gh/example/theme/main/photo.jpg')

    expect(unwrapStaticallyImage(value)).toBeUndefined()
  })

  it('should return undefined for the same path on another host', () => {
    const value = new URL('https://cdn.statically.io.example.com/img/www.example.com/photo.jpg')

    expect(unwrapStaticallyImage(value)).toBeUndefined()
  })
})
