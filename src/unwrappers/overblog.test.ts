import { describe, expect, it } from 'bun:test'
import { purifyUrl } from '../clean.js'
import { unwrapOverblog } from './overblog.js'

describe('unwrapOverblog', () => {
  it('should extract the target', () => {
    const value = new URL(
      'http://example.over-blog.com/ext/http://www.un.org/french/pubs/chronique/2001/numero3/0301p24.html',
    )
    const expected = 'http://www.un.org/french/pubs/chronique/2001/numero3/0301p24.html'

    expect(unwrapOverblog(value)).toBe(expected)
  })

  it('should keep the query and the fragment of the target', () => {
    const value = new URL(
      'http://example.over-blog.com/ext/http://example.com/blog/?p=19134#comment-131080',
    )
    const expected = 'http://example.com/blog/?p=19134#comment-131080'

    expect(unwrapOverblog(value)).toBe(expected)
  })

  it('should extract a target from a blog with a dot in its name', () => {
    const value = new URL('http://two.words.over-blog.com/ext/http://example.com/')
    const expected = 'http://example.com/'

    expect(unwrapOverblog(value)).toBe(expected)
  })

  it('should return undefined for a path that names no url', () => {
    const value = new URL('http://example.over-blog.com/ext/article-19134.html')

    expect(unwrapOverblog(value)).toBeUndefined()
  })

  it('should return undefined for a path before the prefix', () => {
    const value = new URL('http://example.over-blog.com/x/ext/http://example.com/')

    expect(unwrapOverblog(value)).toBeUndefined()
  })

  it('should return undefined for the image resizer', () => {
    const value = new URL(
      'http://resize.over-blog.com/400x260-ct.jpg?https://example.com/photo.jpg',
    )

    expect(unwrapOverblog(value)).toBeUndefined()
  })

  it('should return undefined on another host', () => {
    const value = new URL('http://example.com/ext/http://example.org/')

    expect(unwrapOverblog(value)).toBeUndefined()
  })

  it('should repair a scheme with one slash', () => {
    const value = 'http://example.over-blog.com/ext/http:/example.com/'
    const expected = 'http://example.com/'

    expect(purifyUrl(value)).toBe(expected)
  })
})
