import { describe, expect, it } from 'bun:test'
import { unwrapBloglovin } from './bloglovin.js'

describe('unwrapBloglovin', () => {
  it('should decode the target', () => {
    const value = new URL(
      'http://www.bloglovin.com/frame?blog=3662817&group=0&frame_type=b&link=aHR0cDovL3d3dy5leGFtcGxlLmNvbS8&frame=1&click=0&user=0',
    )
    const expected = 'http://www.example.com/'

    expect(unwrapBloglovin(value)).toBe(expected)
  })

  it('should decode a target that holds the base64url alphabet', () => {
    const value = new URL(
      'http://www.bloglovin.com/frame?blog=10962185&link=aHR0cDovL2V4YW1wbGUuY29tLzIwMTUvMDUvYmxvZy1wb3N0Lmh0bWw_bT0x&frame=1',
    )
    const expected = 'http://example.com/2015/05/blog-post.html?m=1'

    expect(unwrapBloglovin(value)).toBe(expected)
  })

  it('should return undefined for a link without a target', () => {
    const value = new URL(
      'http://www.bloglovin.com/frame?blog=3662817&group=0&frame_type=b&frame=1',
    )

    expect(unwrapBloglovin(value)).toBeUndefined()
  })

  it('should return undefined for another path on the host', () => {
    const value = new URL(
      'http://www.bloglovin.com/blogs/scholar-3662817?link=aHR0cDovL3d3dy5leGFtcGxlLmNvbS8',
    )

    expect(unwrapBloglovin(value)).toBeUndefined()
  })

  it('should return undefined for the shape on another host', () => {
    const value = new URL('http://www.example.org/frame?link=aHR0cDovL3d3dy5leGFtcGxlLmNvbS8')

    expect(unwrapBloglovin(value)).toBeUndefined()
  })
})
