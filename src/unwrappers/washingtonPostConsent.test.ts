import { describe, expect, it } from 'bun:test'
import { unwrapWashingtonPostConsent } from './washingtonPostConsent.js'

describe('unwrapWashingtonPostConsent', () => {
  it('should extract the target', () => {
    const value = new URL(
      'https://www.washingtonpost.com/gdpr-consent/?next_url=https%3a%2f%2fwww.washingtonpost.com%2ftechnology%2f2020%2f07%2f29%2fapple-google-facebook-amazon-congress-hearing%2f',
    )
    const expected =
      'https://www.washingtonpost.com/technology/2020/07/29/apple-google-facebook-amazon-congress-hearing/'

    expect(unwrapWashingtonPostConsent(value)).toBe(expected)
  })

  it('should return undefined for another page of the site', () => {
    const value = new URL(
      'https://www.washingtonpost.com/subscribe/?next_url=https%3a%2f%2fwww.washingtonpost.com%2ftechnology%2f',
    )

    expect(unwrapWashingtonPostConsent(value)).toBeUndefined()
  })

  it('should return undefined for the consent page without a target', () => {
    const value = new URL('https://www.washingtonpost.com/gdpr-consent/')

    expect(unwrapWashingtonPostConsent(value)).toBeUndefined()
  })

  it('should return undefined for another host', () => {
    const value = new URL(
      'https://www.example.com/gdpr-consent/?next_url=https%3a%2f%2fwww.washingtonpost.com%2ftechnology%2f',
    )

    expect(unwrapWashingtonPostConsent(value)).toBeUndefined()
  })
})
