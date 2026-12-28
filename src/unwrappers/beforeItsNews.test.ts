import { describe, expect, it } from 'bun:test'
import { unwrapBeforeItsNews } from './beforeItsNews.js'

describe('unwrapBeforeItsNews', () => {
  it('should extract the target', () => {
    const value = new URL(
      'http://beforeitsnews.com/r2/?url=http://www.example.com/Chapter%205%20GMO%20section.pdf',
    )
    const expected = 'http://www.example.com/Chapter%205%20GMO%20section.pdf'

    expect(unwrapBeforeItsNews(value)).toBe(expected)
  })

  it('should extract the target under /v3/', () => {
    const value = new URL(
      'https://beforeitsnews.com/v3/r2/?url=http://www.example.com/survival-prepping-solutions/',
    )
    const expected = 'http://www.example.com/survival-prepping-solutions/'

    expect(unwrapBeforeItsNews(value)).toBe(expected)
  })

  it('should keep every param of a raw target', () => {
    const value = new URL(
      'https://beforeitsnews.com/v3/r2/?url=http://www.example.com/page?a=1&b=2',
    )
    const expected = 'http://www.example.com/page?a=1&b=2'

    expect(unwrapBeforeItsNews(value)).toBe(expected)
  })

  it('should decode an encoded target', () => {
    const value = new URL('http://beforeitsnews.com/r2/?url=http%3A%2F%2Fwww.example.com%2Fpage')
    const expected = 'http://www.example.com/page'

    expect(unwrapBeforeItsNews(value)).toBe(expected)
  })

  it('should decode a base64 target', () => {
    const value = new URL(
      'https://beforeitsnews.com/v3/r2/?url=aHR0cHM6Ly93d3cuZXhhbXBsZS5jb20vdHdlbnR5LXR3by1mYWNlcy8=',
    )
    const expected = 'https://www.example.com/twenty-two-faces/'

    expect(unwrapBeforeItsNews(value)).toBe(expected)
  })

  it('should keep a target without a scheme', () => {
    const value = new URL('https://beforeitsnews.com/v3/r2/?url=www.example.com/page')
    const expected = 'www.example.com/page'

    expect(unwrapBeforeItsNews(value)).toBe(expected)
  })

  it('should return undefined for a link without a target', () => {
    const value = new URL('http://beforeitsnews.com/r2/')

    expect(unwrapBeforeItsNews(value)).toBeUndefined()
  })

  it('should return undefined for a path below the leaving page', () => {
    const value = new URL('http://beforeitsnews.com/r2/about?url=http://www.example.com/')

    expect(unwrapBeforeItsNews(value)).toBeUndefined()
  })

  it('should return undefined for the leaving page below another path', () => {
    const value = new URL('http://beforeitsnews.com/v2/r2/?url=http://www.example.com/')

    expect(unwrapBeforeItsNews(value)).toBeUndefined()
  })

  it('should return undefined for the shape on another host', () => {
    const value = new URL('http://www.example.org/r2/?url=http://www.example.com/')

    expect(unwrapBeforeItsNews(value)).toBeUndefined()
  })

  it('should extract the target on img.beforeitsnews.com', () => {
    const value = new URL('http://img.beforeitsnews.com/r2/?url=http://www.example.com/news')
    const expected = 'http://www.example.com/news'

    expect(unwrapBeforeItsNews(value)).toBe(expected)
  })
})
