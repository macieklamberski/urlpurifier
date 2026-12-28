import { describe, expect, it } from 'bun:test'
import { unwrapTumblrConsent } from './tumblrConsent.js'

describe('unwrapTumblrConsent', () => {
  it('should extract the target', () => {
    const value = new URL(
      'https://www.tumblr.com/privacy/consent?redirect=https%3A%2F%2Fexample.tumblr.com%2Fpost%2F182044988778',
    )
    const expected = 'https://example.tumblr.com/post/182044988778'

    expect(unwrapTumblrConsent(value)).toBe(expected)
  })

  it('should extract the target of the begin page', () => {
    const value = new URL(
      'https://www.tumblr.com/privacy/consent/begin?redirect=https%3A%2F%2Fexample.tumblr.com%2Fpost%2F182044988778&v=2',
    )
    const expected = 'https://example.tumblr.com/post/182044988778'

    expect(unwrapTumblrConsent(value)).toBe(expected)
  })

  it('should return undefined for the privacy policy', () => {
    const value = new URL(
      'https://www.tumblr.com/privacy?redirect=https%3A%2F%2Fexample.tumblr.com%2F',
    )

    expect(unwrapTumblrConsent(value)).toBeUndefined()
  })

  it('should return undefined for the consent page without a target', () => {
    const value = new URL('https://www.tumblr.com/privacy/consent')

    expect(unwrapTumblrConsent(value)).toBeUndefined()
  })

  it('should return undefined for a blog', () => {
    const value = new URL(
      'https://example.tumblr.com/privacy/consent?redirect=https%3A%2F%2Fexample.org%2F',
    )

    expect(unwrapTumblrConsent(value)).toBeUndefined()
  })
})
