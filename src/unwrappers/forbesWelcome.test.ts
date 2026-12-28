import { describe, expect, it } from 'bun:test'
import { unwrapForbesWelcome } from './forbesWelcome.js'

describe('unwrapForbesWelcome', () => {
  it('should extract the article without the stamp in the fragment', () => {
    const value = new URL(
      'https://www.forbes.com/forbes/welcome/?toURL=https://www.forbes.com/sites/miketempleman/2017/09/06/17-stats-about-video-marketing/&refURL=&referrer=#586e38b4567f',
    )
    const expected =
      'https://www.forbes.com/sites/miketempleman/2017/09/06/17-stats-about-video-marketing/'

    expect(unwrapForbesWelcome(value)).toBe(expected)
  })

  it('should extract the article without the trailing slash', () => {
    const value = new URL(
      'https://www.forbes.com/forbes/welcome?toURL=https://www.forbes.com/sites/miketempleman/2017/09/06/17-stats-about-video-marketing/&refURL=&referrer=',
    )
    const expected =
      'https://www.forbes.com/sites/miketempleman/2017/09/06/17-stats-about-video-marketing/'

    expect(unwrapForbesWelcome(value)).toBe(expected)
  })

  it('should return undefined for a link without an article', () => {
    const value = new URL('https://www.forbes.com/forbes/welcome/?refURL=&referrer=')

    expect(unwrapForbesWelcome(value)).toBeUndefined()
  })

  it('should return undefined for a path below the welcome page', () => {
    const value = new URL(
      'https://www.forbes.com/forbes/welcome/about/?toURL=http%3A%2F%2Fwww.example.com%2F',
    )

    expect(unwrapForbesWelcome(value)).toBeUndefined()
  })

  it('should return undefined for the welcome page below another path', () => {
    const value = new URL(
      'https://www.forbes.com/x/forbes/welcome/?toURL=http%3A%2F%2Fwww.example.com%2F',
    )

    expect(unwrapForbesWelcome(value)).toBeUndefined()
  })

  it('should return undefined for the shape on another host', () => {
    const value = new URL(
      'https://www.example.org/forbes/welcome/?toURL=http%3A%2F%2Fwww.example.com%2F',
    )

    expect(unwrapForbesWelcome(value)).toBeUndefined()
  })
})
