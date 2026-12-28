import { describe, expect, it } from 'bun:test'
import { unwrapSinaRss } from './sinaRss.js'

describe('unwrapSinaRss', () => {
  it('should extract the target', () => {
    const value = new URL(
      'http://go.rss.sina.com.cn/redirect.php?url=http://blog.sina.com.cn/s/blog_69700d230102xi8i.html',
    )
    const expected = 'http://blog.sina.com.cn/s/blog_69700d230102xi8i.html'

    expect(unwrapSinaRss(value)).toBe(expected)
  })

  it('should return undefined for a link without a target', () => {
    const value = new URL('http://go.rss.sina.com.cn/redirect.php')

    expect(unwrapSinaRss(value)).toBeUndefined()
  })

  it('should return undefined for another path on the host', () => {
    const value = new URL('http://go.rss.sina.com.cn/index.php?url=http%3A%2F%2Fwww.example.com%2F')

    expect(unwrapSinaRss(value)).toBeUndefined()
  })

  it('should return undefined for the shape on another host', () => {
    const value = new URL('http://www.example.org/redirect.php?url=http%3A%2F%2Fwww.example.com%2F')

    expect(unwrapSinaRss(value)).toBeUndefined()
  })
})
