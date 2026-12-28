import { describe, expect, it } from 'bun:test'
import { unwrapFeedburnerScript } from './feedburnerScript.js'

describe('unwrapFeedburnerScript', () => {
  it('should extract the post', () => {
    const value = new URL(
      'http://feeds.feedburner.com/~s/ExampleFeed?i=https://www.example.com/goto.php?id=1779098765',
    )
    const expected = 'https://www.example.com/goto.php?id=1779098765'

    expect(unwrapFeedburnerScript(value)).toBe(expected)
  })

  it('should extract the post of a script without a feed name', () => {
    const value = new URL(
      'http://feeds.feedburner.com/~s/?i=http://www.example.com/a-hatteras-story.htm',
    )
    const expected = 'http://www.example.com/a-hatteras-story.htm'

    expect(unwrapFeedburnerScript(value)).toBe(expected)
  })

  it('should extract the post of a feed name in two parts', () => {
    const value = new URL(
      'http://feeds.feedburner.com/~s/blogspot/INhS?i=http://www.example.com/2008/11/post.html',
    )
    const expected = 'http://www.example.com/2008/11/post.html'

    expect(unwrapFeedburnerScript(value)).toBe(expected)
  })

  it('should extract the post after an encoded tilde', () => {
    const value = new URL(
      'http://feeds.feedburner.com/%7Es/ExampleFeed?i=http://www.example.com/2008/11/post.html',
    )
    const expected = 'http://www.example.com/2008/11/post.html'

    expect(unwrapFeedburnerScript(value)).toBe(expected)
  })

  it('should extract the post of a TypePad script', () => {
    const value = new URL(
      'https://feeds.feedburner.com/~s.typepad/jmm403/educare?i=https%3A%2F%2Fwww.example.com%2F2004%2F09%2Fa_priori.html',
    )
    const expected = 'https://www.example.com/2004/09/a_priori.html'

    expect(unwrapFeedburnerScript(value)).toBe(expected)
  })

  it('should extract the post on feedproxy.google.com', () => {
    const value = new URL(
      'http://feedproxy.google.com/~s/1cahen/?i=http://www.example.com/content/portfolio',
    )
    const expected = 'http://www.example.com/content/portfolio'

    expect(unwrapFeedburnerScript(value)).toBe(expected)
  })

  it('should return undefined for a script without a post', () => {
    const value = new URL('http://feeds.feedburner.com/~s/ExampleFeed')

    expect(unwrapFeedburnerScript(value)).toBeUndefined()
  })

  it('should return undefined for the flare path', () => {
    const value = new URL(
      'http://feeds.feedburner.com/~ff/ExampleFeed?i=http://www.example.com/post',
    )

    expect(unwrapFeedburnerScript(value)).toBeUndefined()
  })

  it('should return undefined for the script below another path', () => {
    const value = new URL(
      'http://feeds.feedburner.com/x/~s/ExampleFeed?i=http://www.example.com/post',
    )

    expect(unwrapFeedburnerScript(value)).toBeUndefined()
  })

  it('should return undefined for the shape on another host', () => {
    const value = new URL('http://www.example.org/~s/ExampleFeed?i=http://www.example.com/post')

    expect(unwrapFeedburnerScript(value)).toBeUndefined()
  })
})
