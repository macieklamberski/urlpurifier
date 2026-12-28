import { describe, expect, it } from 'bun:test'
import { unwrapMixx } from './mixx.js'

describe('unwrapMixx', () => {
  it('should extract the page', () => {
    const value = new URL(
      'http://www.mixx.com/submit?page_url=http%3A%2F%2Fwww.example.com%2Fshopping%2Foutlets%2F&title=Outlets',
    )
    const expected = 'http://www.example.com/shopping/outlets/'

    expect(unwrapMixx(value)).toBe(expected)
  })

  it('should extract the page of the story form', () => {
    const value = new URL(
      'http://www.mixx.com/submit/story?page_url=http%3A%2F%2Fwww.example.com%2F2010%2F11%2F23%2Findex.html%3Fhpt%3DT2&title=Report&description=North',
    )
    const expected = 'http://www.example.com/2010/11/23/index.html?hpt=T2'

    expect(unwrapMixx(value)).toBe(expected)
  })

  it('should return undefined for a page held only in the title', () => {
    const value = new URL('http://www.mixx.com/submit?title=http%3A%2F%2Fwww.example.com%2F')

    expect(unwrapMixx(value)).toBeUndefined()
  })

  it('should return undefined for a path below the form', () => {
    const value = new URL(
      'http://www.mixx.com/submit/story/12?page_url=http%3A%2F%2Fwww.example.com%2F',
    )

    expect(unwrapMixx(value)).toBeUndefined()
  })

  it('should return undefined for the form below another path', () => {
    const value = new URL('http://www.mixx.com/x/submit?page_url=http%3A%2F%2Fwww.example.com%2F')

    expect(unwrapMixx(value)).toBeUndefined()
  })

  it('should return undefined for the shape on another host', () => {
    const value = new URL('http://www.example.org/submit?page_url=http%3A%2F%2Fwww.example.com%2F')

    expect(unwrapMixx(value)).toBeUndefined()
  })

  it('should extract the page on mini.mixx.com', () => {
    const value = new URL(
      'http://mini.mixx.com/submit?page_url=http%3A%2F%2Fwww.example.com%2Fnews',
    )
    const expected = 'http://www.example.com/news'

    expect(unwrapMixx(value)).toBe(expected)
  })
})
