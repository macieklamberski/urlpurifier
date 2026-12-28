import { describe, expect, it } from 'bun:test'
import { unwrapBlogmura } from './blogmura.js'

describe('unwrapBlogmura', () => {
  it('should extract the target', () => {
    const value = new URL(
      'https://link.blogmura.com/out/?ch=01453730&url=http%3A%2F%2Fexample.com%2F',
    )
    const expected = 'http://example.com/'

    expect(unwrapBlogmura(value)).toBe(expected)
  })

  it('should extract a post', () => {
    const value = new URL(
      'http://link.blogmura.com/out/?ch=00956347&item=000283623233&url=http%3A%2F%2Fexample.com%2Fblog-entry-89.html',
    )
    const expected = 'http://example.com/blog-entry-89.html'

    expect(unwrapBlogmura(value)).toBe(expected)
  })

  it('should extract the target without a trailing slash', () => {
    const value = new URL(
      'https://link.blogmura.com/out?ch=01453730&url=http%3A%2F%2Fexample.com%2F',
    )
    const expected = 'http://example.com/'

    expect(unwrapBlogmura(value)).toBe(expected)
  })

  it('should return undefined without a target', () => {
    const value = new URL('https://link.blogmura.com/out/?ch=01453730')

    expect(unwrapBlogmura(value)).toBeUndefined()
  })

  it('should return undefined for another path', () => {
    const value = new URL(
      'https://link.blogmura.com/in/?ch=01453730&url=http%3A%2F%2Fexample.com%2F',
    )

    expect(unwrapBlogmura(value)).toBeUndefined()
  })

  it('should return undefined on another host', () => {
    const value = new URL('https://example.com/out/?ch=01453730&url=http%3A%2F%2Fexample.org%2F')

    expect(unwrapBlogmura(value)).toBeUndefined()
  })
})
