import { describe, expect, it } from 'bun:test'
import { unwrapFeedburnerEmailFlare } from './feedburnerEmailFlare.js'

describe('unwrapFeedburnerEmailFlare', () => {
  it('should extract the post', () => {
    const value = new URL(
      'http://www.feedburner.com/fb/a/emailFlare?itemTitle=Misterios+de+la+Naturaleza&uri=https%3A%2F%2Fwww.example.com%2Fblog%2F2026%2F06%2F05%2Fmisterios-de-la-naturaleza-2%2F',
    )
    const expected = 'https://www.example.com/blog/2026/06/05/misterios-de-la-naturaleza-2/'

    expect(unwrapFeedburnerEmailFlare(value)).toBe(expected)
  })

  it('should return undefined for a post held only in the title', () => {
    const value = new URL(
      'http://www.feedburner.com/fb/a/emailFlare?itemTitle=http%3A%2F%2Fwww.example.com%2F',
    )

    expect(unwrapFeedburnerEmailFlare(value)).toBeUndefined()
  })

  it('should return undefined for the ping form', () => {
    const value = new URL(
      'http://www.feedburner.com/fb/a/pingSubmit?bloglink=http%3A%2F%2Fwww.example.com%2F',
    )

    expect(unwrapFeedburnerEmailFlare(value)).toBeUndefined()
  })

  it('should return undefined for the carrier on another path', () => {
    const value = new URL(
      'http://www.feedburner.com/fb/a/mailverify?uri=http%3A%2F%2Fwww.example.com%2F',
    )

    expect(unwrapFeedburnerEmailFlare(value)).toBeUndefined()
  })

  it('should return undefined for the shape on another host', () => {
    const value = new URL(
      'http://www.example.org/fb/a/emailFlare?uri=http%3A%2F%2Fwww.example.com%2F',
    )

    expect(unwrapFeedburnerEmailFlare(value)).toBeUndefined()
  })
})
