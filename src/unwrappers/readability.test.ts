import { describe, expect, it } from 'bun:test'
import { unwrapReadability } from './readability.js'

describe('unwrapReadability', () => {
  it('should extract the page', () => {
    const value = new URL(
      'https://www.readability.com/read?url=http://www.example.com/uncategorized/20801/some-useful-interview-techniques/',
    )
    const expected = 'http://www.example.com/uncategorized/20801/some-useful-interview-techniques/'

    expect(unwrapReadability(value)).toBe(expected)
  })

  it('should extract the page of the mobile view', () => {
    const value = new URL(
      'http://www.readability.com/m?url=http://www.example.com/2015/03/09/watch-battery-details/',
    )
    const expected = 'http://www.example.com/2015/03/09/watch-battery-details/'

    expect(unwrapReadability(value)).toBe(expected)
  })

  it('should return undefined for a link without a page', () => {
    const value = new URL('https://www.readability.com/read')

    expect(unwrapReadability(value)).toBeUndefined()
  })

  it('should return undefined for another path on the host', () => {
    const value = new URL('https://www.readability.com/save?url=http%3A%2F%2Fwww.example.com%2F')

    expect(unwrapReadability(value)).toBeUndefined()
  })

  it('should return undefined for the shape on another host', () => {
    const value = new URL('https://www.example.org/read?url=http%3A%2F%2Fwww.example.com%2F')

    expect(unwrapReadability(value)).toBeUndefined()
  })
})
