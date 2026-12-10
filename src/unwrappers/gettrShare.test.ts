import { describe, expect, it } from 'bun:test'
import { unwrapGettrShare } from './gettrShare.js'

describe('unwrapGettrShare', () => {
  it('should extract a percent-encoded url after text', () => {
    const value = new URL(
      'https://gettr.com/share?text=NFL%20Game%20Day%20Takeaways%3A%20Week%2017&url=https%3A%2F%2Fexample.com%2Fnfl-game-day-takeaways-week-17-early-games%2F',
    )
    const expected = 'https://example.com/nfl-game-day-takeaways-week-17-early-games/'

    expect(unwrapGettrShare(value)).toBe(expected)
  })

  it('should extract a url after an empty leading param', () => {
    const value = new URL(
      'https://gettr.com/share?&text=Citizen+Vigilante&url=https%3A%2F%2Fwww.example.com%2Farticles%2F2026%2F06%2Fcitizen-vigilante.html',
    )
    const expected = 'https://www.example.com/articles/2026/06/citizen-vigilante.html'

    expect(unwrapGettrShare(value)).toBe(expected)
  })

  it('should extract a raw url', () => {
    const value = new URL('https://gettr.com/share?url=https://example.com/post&text=Hello')
    const expected = 'https://example.com/post'

    expect(unwrapGettrShare(value)).toBe(expected)
  })

  it('should extract a url from a path with a trailing slash', () => {
    const value = new URL('https://gettr.com/share/?url=https%3A%2F%2Fexample.com%2Fpost')
    const expected = 'https://example.com/post'

    expect(unwrapGettrShare(value)).toBe(expected)
  })

  it('should match the path in any case', () => {
    const value = new URL('https://gettr.com/Share?url=https%3A%2F%2Fexample.com%2Fpost')
    const expected = 'https://example.com/post'

    expect(unwrapGettrShare(value)).toBe(expected)
  })

  it('should decode a twice-encoded url', () => {
    const value = new URL('https://gettr.com/share?url=https%253A%252F%252Fexample.com%252Fpost')
    const expected = 'https://example.com/post'

    expect(unwrapGettrShare(value)).toBe(expected)
  })

  it('should return undefined for a url held only in text', () => {
    const value = new URL('https://gettr.com/share?text=https%3A%2F%2Fexample.com%2Fpost')

    expect(unwrapGettrShare(value)).toBeUndefined()
  })

  it('should return undefined for an empty url', () => {
    const value = new URL('https://gettr.com/share?url=&text=Hello')

    expect(unwrapGettrShare(value)).toBeUndefined()
  })

  it('should return undefined for another path on the host', () => {
    const value = new URL('https://gettr.com/compose?url=https%3A%2F%2Fexample.com%2Fpost')

    expect(unwrapGettrShare(value)).toBeUndefined()
  })

  it('should return undefined for the shape on another host', () => {
    const value = new URL('https://example.com/share?url=https%3A%2F%2Fexample.org%2Fpost')

    expect(unwrapGettrShare(value)).toBeUndefined()
  })

  it('should drop the link fragment', () => {
    const value = new URL(
      'https://gettr.com/share?url=https%3A%2F%2Fexample.com%2Fpost%2F&#038;text=New%20post',
    )
    const expected = 'https://example.com/post/'

    expect(unwrapGettrShare(value)).toBe(expected)
  })

  it('should read the first of repeated url params', () => {
    const value = new URL(
      'https://gettr.com/share?url=https%3A%2F%2Fexample.com%2Fpost%2F&url=https%3A%2F%2Fexample.com%2F',
    )
    const expected = 'https://example.com/post/'

    expect(unwrapGettrShare(value)).toBe(expected)
  })
})
