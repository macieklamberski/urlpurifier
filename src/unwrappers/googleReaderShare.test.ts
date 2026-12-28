import { describe, expect, it } from 'bun:test'
import { unwrapGoogleReaderShare } from './googleReaderShare.js'

describe('unwrapGoogleReaderShare', () => {
  it('should extract the page', () => {
    const value = new URL(
      'http://www.google.com/reader/link?url=http://www.example.com/2010/09/29/social-media-in-school/&title=The%20Case&srcTitle=Example&srcUrl=http://www.example.com',
    )
    const expected = 'http://www.example.com/2010/09/29/social-media-in-school/'

    expect(unwrapGoogleReaderShare(value)).toBe(expected)
  })

  it('should extract the page of the edit form', () => {
    const value = new URL(
      'http://www.google.com/reader/link?op=edit&bkmk=http%3A%2F%2Fwww.example.com%2Fpost&title=Post',
    )
    const expected = 'http://www.example.com/post'

    expect(unwrapGoogleReaderShare(value)).toBe(expected)
  })

  it('should return undefined for a link that names only the source site', () => {
    const value = new URL(
      'http://www.google.com/reader/link?title=The%20Case&srcUrl=http://www.example.com',
    )

    expect(unwrapGoogleReaderShare(value)).toBeUndefined()
  })

  it('should return undefined for another path of the reader', () => {
    const value = new URL('http://www.google.com/reader/view/?url=http%3A%2F%2Fwww.example.com%2F')

    expect(unwrapGoogleReaderShare(value)).toBeUndefined()
  })

  it('should return undefined for the shape on another host', () => {
    const value = new URL('http://www.example.org/reader/link?url=http%3A%2F%2Fwww.example.com%2F')

    expect(unwrapGoogleReaderShare(value)).toBeUndefined()
  })
})
