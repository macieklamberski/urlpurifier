import { describe, expect, it } from 'bun:test'
import { unwrapSteamLinkfilter } from './steamLinkfilter.js'

describe('unwrapSteamLinkfilter', () => {
  it('should extract target from url param', () => {
    const value = new URL(
      'https://steamcommunity.com/linkfilter/?url=https%3A%2F%2Fexample.com%2Farticle',
    )
    const expected = 'https://example.com/article'

    expect(unwrapSteamLinkfilter(value)).toBe(expected)
  })

  it('should extract target from u param', () => {
    const value = new URL(
      'https://steamcommunity.com/linkfilter/?u=https%3A%2F%2Fexample.com%2Farticle',
    )
    const expected = 'https://example.com/article'

    expect(unwrapSteamLinkfilter(value)).toBe(expected)
  })

  it('should return undefined when url param is missing', () => {
    const value = new URL('https://steamcommunity.com/linkfilter/?other=value')

    expect(unwrapSteamLinkfilter(value)).toBeUndefined()
  })

  it('should return undefined for non-linkfilter Steam paths', () => {
    const value = new URL('https://steamcommunity.com/profile?url=https%3A%2F%2Fexample.com')

    expect(unwrapSteamLinkfilter(value)).toBeUndefined()
  })

  it('should return undefined for u param on non-linkfilter Steam paths', () => {
    const value = new URL('https://steamcommunity.com/id/example?u=https%3A%2F%2Fexample.com')

    expect(unwrapSteamLinkfilter(value)).toBeUndefined()
  })

  it('should return undefined for non-Steam hosts', () => {
    const value = new URL('https://example.com/linkfilter/?url=https%3A%2F%2Fother.com')

    expect(unwrapSteamLinkfilter(value)).toBeUndefined()
  })

  it('should return undefined for an unlisted subdomain', () => {
    const value = new URL(
      'https://store.steamcommunity.com/linkfilter/?url=https%3A%2F%2Fexample.com%2Fpage',
    )

    expect(unwrapSteamLinkfilter(value)).toBeUndefined()
  })

  it('should return undefined for a lookalike host', () => {
    const value = new URL(
      'https://examplesteamcommunity.com/linkfilter/?url=https%3A%2F%2Fexample.com%2Fpage',
    )

    expect(unwrapSteamLinkfilter(value)).toBeUndefined()
  })

  it('should extract a target glued into the path', () => {
    const value = new URL('http://steamcommunity.com/linkfilter/http://example.com/moS1SHL.jpg')
    const expected = 'http://example.com/moS1SHL.jpg'

    expect(unwrapSteamLinkfilter(value)).toBe(expected)
  })

  it('should keep the query of a target glued into the path', () => {
    const value = new URL('https://steamcommunity.com/linkfilter/https://example.com/page?a=1&b=2')
    const expected = 'https://example.com/page?a=1&b=2'

    expect(unwrapSteamLinkfilter(value)).toBe(expected)
  })

  it('should keep a url param of a target glued into the path', () => {
    const value = new URL(
      'https://steamcommunity.com/linkfilter/https://example.com/page?url=https://example.org/',
    )
    const expected = 'https://example.com/page?url=https://example.org/'

    expect(unwrapSteamLinkfilter(value)).toBe(expected)
  })

  it('should return undefined for a target after a longer path word', () => {
    const value = new URL('https://steamcommunity.com/linkfilters/https://example.com/page')

    expect(unwrapSteamLinkfilter(value)).toBeUndefined()
  })

  it('should return undefined for a linkfilter path under a prefix', () => {
    const value = new URL('https://steamcommunity.com/x/linkfilter/https://example.com/page')

    expect(unwrapSteamLinkfilter(value)).toBeUndefined()
  })

  it('should return undefined for the path shape on another host', () => {
    const value = new URL('https://example.org/linkfilter/https://example.com/page')

    expect(unwrapSteamLinkfilter(value)).toBeUndefined()
  })
})
