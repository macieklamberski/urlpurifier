import { describe, expect, it } from 'bun:test'
import { unwrapSkimlinks } from './skimlinks.js'

describe('unwrapSkimlinks', () => {
  it('should extract target from url param', () => {
    const value = new URL(
      'https://go.skimresources.com/?id=12345&xs=1&url=https%3A%2F%2Fexample.com%2Fproduct',
    )
    const expected = 'https://example.com/product'

    expect(unwrapSkimlinks(value)).toBe(expected)
  })

  it('should return undefined when url param is missing', () => {
    const value = new URL('https://go.skimresources.com/?id=12345&xs=1')

    expect(unwrapSkimlinks(value)).toBeUndefined()
  })

  it('should return undefined for non-Skimlinks hosts', () => {
    const value = new URL('https://example.com/?url=https%3A%2F%2Fother.com')

    expect(unwrapSkimlinks(value)).toBeUndefined()
  })

  it('should return undefined for another path on the host', () => {
    const value = new URL(
      'https://go.skimresources.com/redirect?url=https%3A%2F%2Fexample.com%2Fpage',
    )

    expect(unwrapSkimlinks(value)).toBeUndefined()
  })

  it('should read url over the page the link sat on', () => {
    const value = new URL(
      'https://rd.skimresources.com/?id=12345&isjs=1&jv=15.11.2&sref=https%3A%2F%2Fexample.org%2Fnews%2Fpost&url=https%3A%2F%2Fwww.example.com%2Fus%2Fapp%2Faudio-studio%2Fid1000000001&xs=1&xtz=-60',
    )
    const expected = 'https://www.example.com/us/app/audio-studio/id1000000001'

    expect(unwrapSkimlinks(value)).toBe(expected)
  })
})
