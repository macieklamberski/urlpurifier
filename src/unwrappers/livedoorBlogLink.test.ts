import { describe, expect, it } from 'bun:test'
import { unwrapLivedoorBlogLink } from './livedoorBlogLink.js'

describe('unwrapLivedoorBlogLink', () => {
  it('should extract the target', () => {
    const value = new URL(
      'http://extlink.blogsys.jp/livedoor/bana19/51192709/b2ce94cf19b6f9ca?u=http%3A%2F%2Fwww.example.com%2F',
    )
    const expected = 'http://www.example.com/'

    expect(unwrapLivedoorBlogLink(value)).toBe(expected)
  })

  it('should extract a target with a query of its own', () => {
    const value = new URL(
      'http://extlink.blogsys.jp/livedoor/kirishop2442/51835534/9ed121abcbec34da?u=http%3A%2F%2Fwww.example.com%2Flink.php%3F1204839',
    )
    const expected = 'http://www.example.com/link.php?1204839'

    expect(unwrapLivedoorBlogLink(value)).toBe(expected)
  })

  it('should return undefined for a link without a target', () => {
    const value = new URL('http://extlink.blogsys.jp/livedoor/bana19/51192709/b2ce94cf19b6f9ca')

    expect(unwrapLivedoorBlogLink(value)).toBeUndefined()
  })

  it('should return undefined for a path below the link', () => {
    const value = new URL(
      'http://extlink.blogsys.jp/livedoor/bana19/51192709/b2ce94cf19b6f9ca/x?u=http%3A%2F%2Fwww.example.com%2F',
    )

    expect(unwrapLivedoorBlogLink(value)).toBeUndefined()
  })

  it('should return undefined for the link below another path', () => {
    const value = new URL(
      'http://extlink.blogsys.jp/x/livedoor/bana19/51192709/b2ce94cf19b6f9ca?u=http%3A%2F%2Fwww.example.com%2F',
    )

    expect(unwrapLivedoorBlogLink(value)).toBeUndefined()
  })

  it('should return undefined for the shape on another host', () => {
    const value = new URL(
      'http://www.example.org/livedoor/bana19/51192709/b2ce94cf19b6f9ca?u=http%3A%2F%2Fwww.example.com%2F',
    )

    expect(unwrapLivedoorBlogLink(value)).toBeUndefined()
  })
})
