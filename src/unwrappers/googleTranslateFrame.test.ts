import { describe, expect, it } from 'bun:test'
import { unwrapGoogleTranslateFrame } from './googleTranslateFrame.js'

describe('unwrapGoogleTranslateFrame', () => {
  it('should extract the page from a frame link', () => {
    const value = new URL(
      'http://209.85.135.104/translate_c?hl=fr&langpair=auto%7Cfr&u=http://www.example.org/content.cfm/medalist&usg=ALkJrhiTliWQqgGw5lGedxlatDEjPKLEqw',
    )
    const expected = 'http://www.example.org/content.cfm/medalist'

    expect(unwrapGoogleTranslateFrame(value)).toBe(expected)
  })

  it('should return undefined when the u param holds no http url', () => {
    const value = new URL('http://209.85.135.104/translate_c?hl=en&u=hello')

    expect(unwrapGoogleTranslateFrame(value)).toBeUndefined()
  })

  it('should return undefined for another path on the address', () => {
    const value = new URL('http://209.85.135.104/search?hl=en&u=http://www.example.org/')

    expect(unwrapGoogleTranslateFrame(value)).toBeUndefined()
  })

  it('should return undefined for a path that ends with the frame path', () => {
    const value = new URL('http://209.85.135.104/docs/translate_c?u=http://www.example.org/')

    expect(unwrapGoogleTranslateFrame(value)).toBeUndefined()
  })

  it('should return undefined for the shape on a named host', () => {
    const value = new URL('http://example.com/translate_c?hl=en&u=http://www.example.org/')

    expect(unwrapGoogleTranslateFrame(value)).toBeUndefined()
  })
})
