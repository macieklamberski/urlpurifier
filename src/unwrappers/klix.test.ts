import { describe, expect, it } from 'bun:test'
import { unwrapKlix } from './klix.js'

describe('unwrapKlix', () => {
  it('should extract the target up to the first ampersand', () => {
    const value = new URL(
      'https://www.klix.ba/redirect/250423081?url=https://example.org/pravosudje/?utm_source=mailpoet&utm_medium=email&utm_source_platform=mailpoet',
    )
    const expected = 'https://example.org/pravosudje/?utm_source=mailpoet'

    expect(unwrapKlix(value)).toBe(expected)
  })

  it('should return undefined for a link without a target', () => {
    const value = new URL('https://www.klix.ba/redirect/250423081')

    expect(unwrapKlix(value)).toBeUndefined()
  })

  it('should return undefined for a path below the article id', () => {
    const value = new URL(
      'https://www.klix.ba/redirect/250423081/galerija?url=https://example.org/',
    )

    expect(unwrapKlix(value)).toBeUndefined()
  })

  it('should return undefined for the redirect below another path', () => {
    const value = new URL('https://www.klix.ba/vijesti/redirect/250423081?url=https://example.org/')

    expect(unwrapKlix(value)).toBeUndefined()
  })

  it('should return undefined for the shape on another host', () => {
    const value = new URL('https://www.example.com/redirect/250423081?url=https://example.org/')

    expect(unwrapKlix(value)).toBeUndefined()
  })
})
