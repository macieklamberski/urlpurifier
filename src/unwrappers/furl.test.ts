import { describe, expect, it } from 'bun:test'
import { unwrapFurl } from './furl.js'

describe('unwrapFurl', () => {
  it('should extract the page', () => {
    const value = new URL(
      'http://www.furl.net/storeIt.jsp?u=http%3A%2F%2Fwww.example.com%2F2008%2F12%2F31%2Ftop-10-posts-for-2008%2F&t=Top%2010%20posts',
    )
    const expected = 'http://www.example.com/2008/12/31/top-10-posts-for-2008/'

    expect(unwrapFurl(value)).toBe(expected)
  })

  it('should return undefined for a page held only in the title', () => {
    const value = new URL('http://www.furl.net/storeIt.jsp?t=http%3A%2F%2Fwww.example.com%2F')

    expect(unwrapFurl(value)).toBeUndefined()
  })

  it('should return undefined for another path on the host', () => {
    const value = new URL('http://www.furl.net/members.jsp?u=http%3A%2F%2Fwww.example.com%2F')

    expect(unwrapFurl(value)).toBeUndefined()
  })

  it('should return undefined for the shape on another host', () => {
    const value = new URL('http://www.example.org/storeIt.jsp?u=http%3A%2F%2Fwww.example.com%2F')

    expect(unwrapFurl(value)).toBeUndefined()
  })
})
