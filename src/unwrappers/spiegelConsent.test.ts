import { describe, expect, it } from 'bun:test'
import { unwrapSpiegelConsent } from './spiegelConsent.js'

describe('unwrapSpiegelConsent', () => {
  it('should extract the target and drop the referrer', () => {
    const value = new URL(
      'https://www.spiegel.de/consent-a-?targetUrl=https%3A%2F%2Fwww.spiegel.de%2Fgesundheit%2Fdiagnose%2Feuropa-luftverschmutzung-verkuerzt-400-000-leben-a-1291814.html&ref=https%3A%2F%2Fwww.google.com%2F',
    )
    const expected =
      'https://www.spiegel.de/gesundheit/diagnose/europa-luftverschmutzung-verkuerzt-400-000-leben-a-1291814.html'

    expect(unwrapSpiegelConsent(value)).toBe(expected)
  })

  it('should return undefined for an article', () => {
    const value = new URL(
      'https://www.spiegel.de/politik/a-1291814.html?targetUrl=https%3A%2F%2Fwww.spiegel.de%2F',
    )

    expect(unwrapSpiegelConsent(value)).toBeUndefined()
  })

  it('should return undefined for the consent page without a target', () => {
    const value = new URL('https://www.spiegel.de/consent-a-')

    expect(unwrapSpiegelConsent(value)).toBeUndefined()
  })

  it('should return undefined for another host', () => {
    const value = new URL(
      'https://www.example.com/consent-a-?targetUrl=https%3A%2F%2Fwww.spiegel.de%2F',
    )

    expect(unwrapSpiegelConsent(value)).toBeUndefined()
  })
})
