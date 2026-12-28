import { describe, expect, it } from 'bun:test'
import { unwrapMailRuShare } from './mailRuShare.js'

describe('unwrapMailRuShare', () => {
  it('should extract the page', () => {
    const value = new URL(
      'https://connect.mail.ru/share?share_url=https%3A%2F%2Fwww.example.com%2Fostuda-2%2F',
    )
    const expected = 'https://www.example.com/ostuda-2/'

    expect(unwrapMailRuShare(value)).toBe(expected)
  })

  it('should extract a raw page', () => {
    const value = new URL('http://connect.mail.ru/share?share_url=http://www.example.com/pczxbje')
    const expected = 'http://www.example.com/pczxbje'

    expect(unwrapMailRuShare(value)).toBe(expected)
  })

  it('should extract the page from the url param', () => {
    const value = new URL('https://connect.mail.ru/share?url=https%3A%2F%2Fwww.example.com%2Fpost')
    const expected = 'https://www.example.com/post'

    expect(unwrapMailRuShare(value)).toBe(expected)
  })

  it('should return undefined for a link without a page', () => {
    const value = new URL('https://connect.mail.ru/share')

    expect(unwrapMailRuShare(value)).toBeUndefined()
  })

  it('should return undefined for the sign-in page', () => {
    const value = new URL(
      'https://connect.mail.ru/login?connect=1&url=http%3A%2F%2Fwww.example.com%2F',
    )

    expect(unwrapMailRuShare(value)).toBeUndefined()
  })

  it('should return undefined for the shape on another host', () => {
    const value = new URL('https://www.example.org/share?share_url=http%3A%2F%2Fwww.example.com%2F')

    expect(unwrapMailRuShare(value)).toBeUndefined()
  })
})
