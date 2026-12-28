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

  it('should return undefined for a path below the feed name', () => {
    const value = new URL(
      'http://feeds.feedburner.com/~s/ExampleFeed/x?i=http://www.example.com/post',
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
