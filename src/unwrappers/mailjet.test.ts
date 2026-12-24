import { describe, expect, it } from 'bun:test'
import { unwrapMailjet } from './mailjet.js'

const prefix =
  '/lnk/BAAAAMldL54AAAAAAAAAARWrI2wAAYCqHMYAAAAAABDU_wBer8KJ5TNy1xnHQT2yu-vCrDoq_gAQgto/1/PGGbIKNGWguuQMqFw_GhsA'

describe('unwrapMailjet', () => {
  it('should extract an unpadded target', () => {
    const value = new URL(`http://x4ris.mjt.lu${prefix}/aHR0cHM6Ly93d3cuZXhhbXBsZS5jb20vbmV3cw`)
    const expected = 'https://www.example.com/news'

    expect(unwrapMailjet(value)).toBe(expected)
  })

  it('should extract a padded target', () => {
    const value = new URL(`http://x4ris.mjt.lu${prefix}/aHR0cHM6Ly93d3cuZXhhbXBsZS5jb20vbmV3cw==`)
    const expected = 'https://www.example.com/news'

    expect(unwrapMailjet(value)).toBe(expected)
  })

  it('should extract a target in the url-safe alphabet', () => {
    const value = new URL(`http://x4ris.mjt.lu${prefix}/aHR0cHM6Ly93d3cuZXhhbXBsZS5jb20vYT9xPT4-Pg`)
    const expected = 'https://www.example.com/a?q=>>>'

    expect(unwrapMailjet(value)).toBe(expected)
  })

  it('should ignore a query appended to the link', () => {
    const value = new URL(
      `http://x4ris.mjt.lu${prefix}/aHR0cHM6Ly93d3cuZXhhbXBsZS5jb20vbmV3cw?utm_source=rss`,
    )
    const expected = 'https://www.example.com/news'

    expect(unwrapMailjet(value)).toBe(expected)
  })

  it('should extract target on mj.am', () => {
    const value = new URL(`http://qqt.mj.am${prefix}/aHR0cHM6Ly93d3cuZXhhbXBsZS5jb20vbmV3cw`)
    const expected = 'https://www.example.com/news'

    expect(unwrapMailjet(value)).toBe(expected)
  })

  it('should extract target on a sender host', () => {
    const value = new URL(
      `https://links.example.org${prefix}/aHR0cHM6Ly93d3cuZXhhbXBsZS5jb20vbmV3cw`,
    )
    const expected = 'https://www.example.com/news'

    expect(unwrapMailjet(value)).toBe(expected)
  })

  it('should keep the fragment of the target', () => {
    const value = new URL(
      `http://2s5u.mj.am${prefix}/aHR0cDovL2V4YW1wbGUuY29tLyNpbnNjcmlwdGlvbg#inscription`,
    )
    const expected = 'http://example.com/#inscription'

    expect(unwrapMailjet(value)).toBe(expected)
  })

  it('should return undefined for a last segment that decodes to plain text', () => {
    const value = new URL(`https://links.example.org${prefix}/bm90IGEgdXJs`)

    expect(unwrapMailjet(value)).toBeUndefined()
  })

  it('should return undefined for a last segment that decodes to no url', () => {
    const value = new URL(`https://links.example.org${prefix}/aHR0cCBpcyBhIHByb3RvY29s`)

    expect(unwrapMailjet(value)).toBeUndefined()
  })

  it('should return undefined for a link without a target', () => {
    const value = new URL(`http://x4ris.mjt.lu${prefix}`)

    expect(unwrapMailjet(value)).toBeUndefined()
  })

  it('should return undefined for a link number that is not a number', () => {
    const value = new URL('https://example.com/lnk/a/b/c/aHR0cHM6Ly93d3cuZXhhbXBsZS5jb20vbmV3cw')

    expect(unwrapMailjet(value)).toBeUndefined()
  })

  it('should return undefined for a segment before the path', () => {
    const value = new URL(`https://example.com/x${prefix}/aHR0cHM6Ly93d3cuZXhhbXBsZS5jb20vbmV3cw`)

    expect(unwrapMailjet(value)).toBeUndefined()
  })

  it('should return undefined for a segment after the target', () => {
    const value = new URL(`https://example.com${prefix}/aHR0cHM6Ly93d3cuZXhhbXBsZS5jb20vbmV3cw/x`)

    expect(unwrapMailjet(value)).toBeUndefined()
  })

  it('should return undefined for the newsletter page of a send', () => {
    const value = new URL('http://x4ris.mjt.lu/nl2/x4ris/5t7.html')

    expect(unwrapMailjet(value)).toBeUndefined()
  })
})
