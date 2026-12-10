import { describe, expect, it } from 'bun:test'
import { unwrapShareOpenly } from './shareOpenly.js'

describe('unwrapShareOpenly', () => {
  it('should extract a raw url from shareopenly.org/share/', () => {
    const value = new URL(
      'https://shareopenly.org/share/?url=https://weblog.example.com/2024/11/bookmarks-9&text=Bookmarks',
    )
    const expected = 'https://weblog.example.com/2024/11/bookmarks-9'

    expect(unwrapShareOpenly(value)).toBe(expected)
  })

  it('should extract a raw url with no text', () => {
    const value = new URL(
      'https://shareopenly.org/share/?url=https://example.com/blog/2026/05/07/near-sunset-sesh/',
    )
    const expected = 'https://example.com/blog/2026/05/07/near-sunset-sesh/'

    expect(unwrapShareOpenly(value)).toBe(expected)
  })

  it('should extract a percent-encoded url', () => {
    const value = new URL(
      'https://shareopenly.org/share/?url=https%3A%2F%2Fexample.com%2Fpost&text=Hello%20world',
    )
    const expected = 'https://example.com/post'

    expect(unwrapShareOpenly(value)).toBe(expected)
  })

  it('should extract a url from a path without the trailing slash', () => {
    const value = new URL('https://shareopenly.org/share?url=https%3A%2F%2Fexample.com%2Fpost')
    const expected = 'https://example.com/post'

    expect(unwrapShareOpenly(value)).toBe(expected)
  })

  it('should extract a url from share/index.php', () => {
    const value = new URL(
      'https://shareopenly.org/share/index.php?url=https%3A%2F%2Fexample.com%2Fpost',
    )
    const expected = 'https://example.com/post'

    expect(unwrapShareOpenly(value)).toBe(expected)
  })

  it('should extract a url from the www host', () => {
    const value = new URL('https://www.shareopenly.org/share/?url=https%3A%2F%2Fexample.com%2Fpost')
    const expected = 'https://example.com/post'

    expect(unwrapShareOpenly(value)).toBe(expected)
  })

  it('should match the path in any case', () => {
    const value = new URL('https://shareopenly.org/Share/?url=https%3A%2F%2Fexample.com%2Fpost')
    const expected = 'https://example.com/post'

    expect(unwrapShareOpenly(value)).toBe(expected)
  })

  it('should decode a twice-encoded url', () => {
    const value = new URL(
      'https://shareopenly.org/share/?url=https%253A%252F%252Fexample.com%252Fpost',
    )
    const expected = 'https://example.com/post'

    expect(unwrapShareOpenly(value)).toBe(expected)
  })

  it('should extract url and ignore a url held in text', () => {
    const value = new URL(
      'https://shareopenly.org/share/?text=https%3A%2F%2Fexample.org%2Fother&url=https%3A%2F%2Fexample.com%2Fpost',
    )
    const expected = 'https://example.com/post'

    expect(unwrapShareOpenly(value)).toBe(expected)
  })

  it('should return undefined for a url held only in text', () => {
    const value = new URL('https://shareopenly.org/share/?text=https%3A%2F%2Fexample.com%2Fpost')

    expect(unwrapShareOpenly(value)).toBeUndefined()
  })

  it('should return undefined for an empty url', () => {
    const value = new URL('https://shareopenly.org/share/?url=&text=Hello')

    expect(unwrapShareOpenly(value)).toBeUndefined()
  })

  it('should return undefined for another path on the host', () => {
    const value = new URL('https://shareopenly.org/about/?url=https%3A%2F%2Fexample.com%2Fpost')

    expect(unwrapShareOpenly(value)).toBeUndefined()
  })

  it('should return undefined for another file under share', () => {
    const value = new URL(
      'https://shareopenly.org/share/other.php?url=https%3A%2F%2Fexample.com%2Fpost',
    )

    expect(unwrapShareOpenly(value)).toBeUndefined()
  })

  it('should return undefined for the shape on another host', () => {
    const value = new URL('https://example.com/share/?url=https%3A%2F%2Fexample.org%2Fpost')

    expect(unwrapShareOpenly(value)).toBeUndefined()
  })

  it('should drop the link fragment', () => {
    const value = new URL(
      'https://shareopenly.org/share/?url=https%3A%2F%2Fexample.com%2Fpost%2F&#038;text=New%20post',
    )
    const expected = 'https://example.com/post/'

    expect(unwrapShareOpenly(value)).toBe(expected)
  })

  it('should read the first of repeated url params', () => {
    const value = new URL(
      'https://shareopenly.org/share/?url=https%3A%2F%2Fexample.com%2Fpost%2F&url=https%3A%2F%2Fexample.com%2F',
    )
    const expected = 'https://example.com/post/'

    expect(unwrapShareOpenly(value)).toBe(expected)
  })
})
