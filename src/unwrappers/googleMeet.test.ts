import { describe, expect, it } from 'bun:test'
import { unwrapGoogleMeet } from './googleMeet.js'

describe('unwrapGoogleMeet', () => {
  it('should extract the target', () => {
    const value = new URL(
      'https://meet.google.com/linkredirect?authuser=1&dest=https%3A%2F%2Fyoutu.be%2FhSjakmJqFPg',
    )
    const expected = 'https://youtu.be/hSjakmJqFPg'

    expect(unwrapGoogleMeet(value)).toBe(expected)
  })

  it('should keep the query of the target', () => {
    const value = new URL(
      'https://meet.google.com/linkredirect?authuser=1&dest=https%3A%2F%2Fexample.com%2Fschool%3Fcoupon%3DMBP',
    )
    const expected = 'https://example.com/school?coupon=MBP'

    expect(unwrapGoogleMeet(value)).toBe(expected)
  })

  it('should return undefined without a target', () => {
    const value = new URL('https://meet.google.com/linkredirect?authuser=0')

    expect(unwrapGoogleMeet(value)).toBeUndefined()
  })

  it('should return undefined for a meeting', () => {
    const value = new URL('https://meet.google.com/abc-defg-hij?dest=https%3A%2F%2Fexample.com%2F')

    expect(unwrapGoogleMeet(value)).toBeUndefined()
  })

  it('should return undefined on another host', () => {
    const value = new URL(
      'https://example.com/linkredirect?authuser=0&dest=https%3A%2F%2Fexample.org%2F',
    )

    expect(unwrapGoogleMeet(value)).toBeUndefined()
  })
})
