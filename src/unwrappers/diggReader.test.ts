import { describe, expect, it } from 'bun:test'
import { unwrapDiggReader } from './diggReader.js'

describe('unwrapDiggReader', () => {
  it('should extract the feed', () => {
    const value = new URL('http://digg.com/reader/search/https%3A%2F%2Fwww.example.com%2Ffeed%2F')
    const expected = 'https://www.example.com/feed/'

    expect(unwrapDiggReader(value)).toBe(expected)
  })

  it('should extract a raw feed', () => {
    const value = new URL('http://digg.com/reader/search/http://www.example.com/feed?format=rss')
    const expected = 'http://www.example.com/feed?format=rss'

    expect(unwrapDiggReader(value)).toBe(expected)
  })

  it('should drop the link fragment', () => {
    const value = new URL(
      'http://digg.com/reader/search/https%3A%2F%2Fwww.example.com%2Ffeed%2F#top',
    )
    const expected = 'https://www.example.com/feed/'

    expect(unwrapDiggReader(value)).toBe(expected)
  })

  it('should return undefined for searched words', () => {
    const value = new URL('http://digg.com/reader/search/example.com')

    expect(unwrapDiggReader(value)).toBeUndefined()
  })

  it('should return undefined for another path of the reader', () => {
    const value = new URL('http://digg.com/reader/feed/https%3A%2F%2Fwww.example.com%2Ffeed%2F')

    expect(unwrapDiggReader(value)).toBeUndefined()
  })

  it('should return undefined for the reader below another path', () => {
    const value = new URL('http://digg.com/x/reader/search/https%3A%2F%2Fwww.example.com%2Ffeed%2F')

    expect(unwrapDiggReader(value)).toBeUndefined()
  })

  it('should return undefined for the shape on another host', () => {
    const value = new URL(
      'http://www.example.org/reader/search/https%3A%2F%2Fwww.example.com%2Ffeed%2F',
    )

    expect(unwrapDiggReader(value)).toBeUndefined()
  })
})
