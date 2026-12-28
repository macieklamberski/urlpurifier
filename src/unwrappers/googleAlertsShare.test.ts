import { describe, expect, it } from 'bun:test'
import { unwrapGoogleAlertsShare } from './googleAlertsShare.js'

describe('unwrapGoogleAlertsShare', () => {
  it('should extract the page', () => {
    const value = new URL(
      'https://www.google.com/alerts/share?hl=en&gl=US&ru=http://www.example.org/post/its-miracle-teenagers-take-out-trash&ss=fb&rt=It%27s+A+Miracle&cd=KhQxNjM4OTc3MjQ0MTI4MTE0MzU3MDI',
    )
    const expected = 'http://www.example.org/post/its-miracle-teenagers-take-out-trash'

    expect(unwrapGoogleAlertsShare(value)).toBe(expected)
  })

  it('should return undefined for a link without a page', () => {
    const value = new URL(
      'https://www.google.com/alerts/share?hl=en&gl=US&ss=fb&rt=It%27s+A+Miracle',
    )

    expect(unwrapGoogleAlertsShare(value)).toBeUndefined()
  })

  it('should return undefined for another path of Google Alerts', () => {
    const value = new URL('https://www.google.com/alerts/remove?ru=http%3A%2F%2Fwww.example.com%2F')

    expect(unwrapGoogleAlertsShare(value)).toBeUndefined()
  })

  it('should return undefined for the shape on another host', () => {
    const value = new URL('https://www.example.org/alerts/share?ru=http%3A%2F%2Fwww.example.com%2F')

    expect(unwrapGoogleAlertsShare(value)).toBeUndefined()
  })
})
