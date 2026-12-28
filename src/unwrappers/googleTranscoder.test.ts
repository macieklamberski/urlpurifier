import { describe, expect, it } from 'bun:test'
import { unwrapGoogleTranscoder } from './googleTranscoder.js'

describe('unwrapGoogleTranscoder', () => {
  it('should extract the target', () => {
    const value = new URL(
      'http://www.google.com/gwt/n?u=http%3A%2F%2Fwww.example.com%2F2007%2F07%2Fblog-post_17.html',
    )
    const expected = 'http://www.example.com/2007/07/blog-post_17.html'

    expect(unwrapGoogleTranscoder(value)).toBe(expected)
  })

  it('should extract a raw target under /gwt/x', () => {
    const value = new URL(
      'http://www.google.com/gwt/x?wsc=bf&u=http://www.example.com/en/20121026-german-doctors&ei=SfOLUODXKKCExQKv4IDYBQ',
    )
    const expected = 'http://www.example.com/en/20121026-german-doctors'

    expect(unwrapGoogleTranscoder(value)).toBe(expected)
  })

  it('should extract the target on gxc.google.com', () => {
    const value = new URL('http://gxc.google.com/gwt/x?u=http%3A%2F%2Fwww.example.com%2Fnews')
    const expected = 'http://www.example.com/news'

    expect(unwrapGoogleTranscoder(value)).toBe(expected)
  })

  it('should return undefined for a link without a target', () => {
    const value = new URL('http://www.google.com/gwt/n?ei=SfOLUODXKKCExQKv4IDYBQ')

    expect(unwrapGoogleTranscoder(value)).toBeUndefined()
  })

  it('should return undefined for a path below the proxy', () => {
    const value = new URL('http://www.google.com/gwt/n/about?u=http%3A%2F%2Fwww.example.com%2F')

    expect(unwrapGoogleTranscoder(value)).toBeUndefined()
  })

  it('should return undefined for the proxy below another path', () => {
    const value = new URL('http://www.google.com/x/gwt/n?u=http%3A%2F%2Fwww.example.com%2F')

    expect(unwrapGoogleTranscoder(value)).toBeUndefined()
  })

  it('should return undefined for the shape on another host', () => {
    const value = new URL('http://www.example.org/gwt/n?u=http%3A%2F%2Fwww.example.com%2F')

    expect(unwrapGoogleTranscoder(value)).toBeUndefined()
  })
})
