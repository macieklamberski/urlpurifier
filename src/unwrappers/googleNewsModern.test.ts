import { describe, expect, it } from 'bun:test'
import { unwrapGoogleNewsModern } from './googleNewsModern.js'

const base64PlusRegex = /\+/g
const base64SlashRegex = /\//g
const base64PaddingRegex = /=+$/

const buildArticleId = (sourceUrl: string): string => {
  const urlBytes = Buffer.from(sourceUrl, 'utf8')
  const payload = Buffer.concat([
    Buffer.from([0x08, 0x13, 0x22, urlBytes.length]),
    urlBytes,
    Buffer.from([0xd2, 0x01, 0x00]),
  ])
  return payload
    .toString('base64')
    .replace(base64PlusRegex, '-')
    .replace(base64SlashRegex, '_')
    .replace(base64PaddingRegex, '')
}

describe('unwrapGoogleNewsModern', () => {
  it('should decode target from /articles/<base64> path', () => {
    const id = buildArticleId('https://example.com/article')
    const value = new URL(`https://news.google.com/articles/${id}`)
    const expected = 'https://example.com/article'

    expect(unwrapGoogleNewsModern(value)).toBe(expected)
  })

  it('should decode target from /rss/articles/<base64> path', () => {
    const id = buildArticleId('https://example.com/article')
    const value = new URL(`https://news.google.com/rss/articles/${id}`)
    const expected = 'https://example.com/article'

    expect(unwrapGoogleNewsModern(value)).toBe(expected)
  })

  it('should decode target from the /__i/rss/rd/articles/<base64> redirect path', () => {
    const id = buildArticleId('https://example.com/article')
    const value = new URL(`https://news.google.com/__i/rss/rd/articles/${id}?oc=5`)
    const expected = 'https://example.com/article'

    expect(unwrapGoogleNewsModern(value)).toBe(expected)
  })

  it('should decode target from the redirect path in another case', () => {
    const id = buildArticleId('https://example.com/article')
    const value = new URL(`https://news.google.com/__I/RSS/RD/Articles/${id}`)
    const expected = 'https://example.com/article'

    expect(unwrapGoogleNewsModern(value)).toBe(expected)
  })

  it('should return undefined for the redirect path on another host', () => {
    const id = buildArticleId('https://example.com/article')
    const value = new URL(`https://example.com/__i/rss/rd/articles/${id}`)

    expect(unwrapGoogleNewsModern(value)).toBeUndefined()
  })

  it('should return undefined for the redirect prefix without articles', () => {
    const id = buildArticleId('https://example.com/article')
    const value = new URL(`https://news.google.com/__i/rss/rd/${id}`)

    expect(unwrapGoogleNewsModern(value)).toBeUndefined()
  })

  it('should return undefined when a segment follows the article id', () => {
    const id = buildArticleId('https://example.com/article')
    const value = new URL(`https://news.google.com/rss/articles/${id}/`)

    expect(unwrapGoogleNewsModern(value)).toBeUndefined()
  })

  it('should return undefined when the id lacks framing bytes', () => {
    const id = Buffer.from('hello world', 'utf8')
      .toString('base64')
      .replace(base64PlusRegex, '-')
      .replace(base64SlashRegex, '_')
      .replace(base64PaddingRegex, '')
    const value = new URL(`https://news.google.com/articles/${id}`)

    expect(unwrapGoogleNewsModern(value)).toBeUndefined()
  })

  it('should return undefined for non-articles paths', () => {
    const value = new URL('https://news.google.com/foryou')

    expect(unwrapGoogleNewsModern(value)).toBeUndefined()
  })

  it('should return undefined for non-Google-News hosts', () => {
    const id = buildArticleId('https://example.com/article')
    const value = new URL(`https://example.com/articles/${id}`)

    expect(unwrapGoogleNewsModern(value)).toBeUndefined()
  })

  it('should return undefined for malformed base64 ids', () => {
    const value = new URL('https://news.google.com/articles/not-valid-base64')

    expect(unwrapGoogleNewsModern(value)).toBeUndefined()
  })

  it('should return undefined for a country domain other than com', () => {
    const id = buildArticleId('https://example.com/article')
    const value = new URL(`https://news.google.de/articles/${id}`)

    expect(unwrapGoogleNewsModern(value)).toBeUndefined()
  })

  it('should return undefined for a lookalike host', () => {
    const id = buildArticleId('https://example.com/article')
    const value = new URL(`https://notnews.google.com/articles/${id}`)

    expect(unwrapGoogleNewsModern(value)).toBeUndefined()
  })

  it('should keep the link fragment', () => {
    const id = buildArticleId('https://example.com/article')
    const value = new URL(`https://news.google.com/rss/articles/${id}#x`)
    const expected = 'https://example.com/article#x'

    expect(unwrapGoogleNewsModern(value)).toBe(expected)
  })

  it('should keep the fragment the target carries', () => {
    const value = new URL(
      'https://news.google.com/rss/articles/CBMiH2h0dHBzOi8vZXhhbXBsZS5jb20vYXJ0aWNsZSN0b3DSAQA',
    )
    const expected = 'https://example.com/article#top'

    expect(unwrapGoogleNewsModern(value)).toBe(expected)
  })

  // Constructed: no link in the walk carries an encoded target.
  const encodedTargets = [
    'https%3A%2F%2Fexample.com%2Farticle',
    'https%253A%252F%252Fexample.com%252Farticle',
    'https%3a%2f%2fexample.com%2farticle',
  ]

  it.each(encodedTargets)('should decode the encoded target %s', (target) => {
    const value = new URL(`https://news.google.com/articles/${buildArticleId(target)}`)
    const expected = 'https://example.com/article'

    expect(unwrapGoogleNewsModern(value)).toBe(expected)
  })

  it('should pass over a url whose framing never ends to the framed one', () => {
    const payload =
      '\x08\x13"\x1ahttps://example.com/draft\xd2\x02https://example.com/article\xd2\x01'
    const id = Buffer.from(payload, 'latin1').toString('base64url')
    const value = new URL(`https://news.google.com/articles/${id}`)
    const expected = 'https://example.com/article'

    expect(unwrapGoogleNewsModern(value)).toBe(expected)
  })

  it('should read an id full of framing bytes in linear time', () => {
    const id = Buffer.from('\x08\x13"'.repeat(200_000), 'latin1').toString('base64url')
    const value = new URL(`https://news.google.com/articles/${id}`)

    expect(unwrapGoogleNewsModern(value)).toBeUndefined()
  })

  it('should read an id full of urls with no end in linear time', () => {
    const id = Buffer.from(`\x08\x13"\x1a${'https:'.repeat(200_000)}`, 'latin1').toString(
      'base64url',
    )
    const value = new URL(`https://news.google.com/articles/${id}`)

    expect(unwrapGoogleNewsModern(value)).toBeUndefined()
  })
})
