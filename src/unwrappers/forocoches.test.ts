import { describe, expect, it } from 'bun:test'
import { purifyUrl } from '../clean.js'
import { unwrapForocoches } from './forocoches.js'

describe('unwrapForocoches', () => {
  it('should extract target from url param', () => {
    const value = new URL(
      'https://forocoches.com/link.php?url=https%3A%2F%2Fmaps.app.goo.gl%2FmVip7xNPNuFwssvx9',
    )
    const expected = 'https://maps.app.goo.gl/mVip7xNPNuFwssvx9'

    expect(unwrapForocoches(value)).toBe(expected)
  })

  it('should extract target on the mobile host', () => {
    const value = new URL(
      'http://m.forocoches.com/link.php?url=https%3A%2F%2Fwww.example.com%2Fwin-dl.html',
    )
    const expected = 'https://www.example.com/win-dl.html'

    expect(unwrapForocoches(value)).toBe(expected)
  })

  it('should return undefined when url param is missing', () => {
    const value = new URL('https://forocoches.com/link.php')

    expect(unwrapForocoches(value)).toBeUndefined()
  })

  it('should return undefined when url param is empty', () => {
    const value = new URL('https://forocoches.com/link.php?url=')

    expect(unwrapForocoches(value)).toBeUndefined()
  })

  it('should keep the wrapper for a non-http target', () => {
    const value = 'https://forocoches.com/link.php?url=javascript%3Aalert(1)'

    expect(purifyUrl(value, { unwrappers: [unwrapForocoches] })).toBe(value)
  })

  it('should return undefined for another path on the host', () => {
    const value = new URL(
      'https://forocoches.com/foro/showthread.php?url=https%3A%2F%2Fwww.example.com%2F',
    )

    expect(unwrapForocoches(value)).toBeUndefined()
  })

  it('should return undefined for the same shape on another host', () => {
    const value = new URL('https://example.org/link.php?url=https%3A%2F%2Fwww.example.com%2F')

    expect(unwrapForocoches(value)).toBeUndefined()
  })
})
