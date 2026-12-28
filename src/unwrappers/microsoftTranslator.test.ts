import { describe, expect, it } from 'bun:test'
import { unwrapMicrosoftTranslator } from './microsoftTranslator.js'

describe('unwrapMicrosoftTranslator', () => {
  it('should extract the target from the page viewer', () => {
    const value = new URL(
      'http://www.microsofttranslator.com/bv.aspx?from=zh-CHS&to=en&a=http%3A%2F%2Fnews.example.com%2F10%2F0506%2F03%2Fall.html',
    )
    const expected = 'http://news.example.com/10/0506/03/all.html'

    expect(unwrapMicrosoftTranslator(value)).toBe(expected)
  })

  it('should extract the target on the ssl host', () => {
    const value = new URL(
      'https://ssl.microsofttranslator.com/bv.aspx?ref=TAns&from=&to=es&a=https%3A%2F%2Fwww.example.com%2Fc%2Fideas',
    )
    const expected = 'https://www.example.com/c/ideas'

    expect(unwrapMicrosoftTranslator(value)).toBe(expected)
  })

  it('should match the path in any case', () => {
    const value = new URL(
      'http://www.microsofttranslator.com/BV.aspx?ref=IE8Activity&a=http%3A%2F%2Fwww.example.com%2Fpost',
    )
    const expected = 'http://www.example.com/post'

    expect(unwrapMicrosoftTranslator(value)).toBe(expected)
  })

  it('should return undefined for the page viewer without a target', () => {
    const value = new URL('http://www.microsofttranslator.com/bv.aspx?from=&to=en')

    expect(unwrapMicrosoftTranslator(value)).toBeUndefined()
  })

  it('should return undefined for another path on the host', () => {
    const value = new URL(
      'http://api.microsofttranslator.com/V2/Http.svc/Translate?a=http%3A%2F%2Fwww.example.com%2F',
    )

    expect(unwrapMicrosoftTranslator(value)).toBeUndefined()
  })

  it('should return undefined for other hosts', () => {
    const value = new URL('http://example.com/bv.aspx?a=http%3A%2F%2Fwww.example.org%2F')

    expect(unwrapMicrosoftTranslator(value)).toBeUndefined()
  })
})
