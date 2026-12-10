import { describe, expect, it } from 'bun:test'
import { unwrapAolImage } from './aolImage.js'

describe('unwrapAolImage', () => {
  it('should extract the source', () => {
    const value = new URL(
      'https://hermes.media.transform.aol.com/607739c88aac7afba1fc7e637b7d96fb2505ab41/w_1200,c_scale,f_auto,q_auto/https://hermes.media.static.aol.com/media/2026/10/13/3118d62b-0056-3b21-89df-3c5bfec65cea/df11bbcb-4e26-41e5-bbfa-272d47865713.jpg',
    )
    const expected =
      'https://hermes.media.static.aol.com/media/2026/10/13/3118d62b-0056-3b21-89df-3c5bfec65cea/df11bbcb-4e26-41e5-bbfa-272d47865713.jpg'

    expect(unwrapAolImage(value)).toBe(expected)
  })

  it('should extract a percent-encoded source', () => {
    // Constructed: the walk carries no encoded source.
    const value = new URL(
      'https://hermes.media.transform.aol.com/607739c88aac7afba1fc7e637b7d96fb2505ab41/w_1200,c_scale,f_auto,q_auto/https%3A%2F%2Fhermes.media.static.aol.com%2Fmedia%2F2026%2F10%2F13%2F3118d62b-0056-3b21-89df-3c5bfec65cea%2Fdf11bbcb-4e26-41e5-bbfa-272d47865713.jpg',
    )
    const expected =
      'https://hermes.media.static.aol.com/media/2026/10/13/3118d62b-0056-3b21-89df-3c5bfec65cea/df11bbcb-4e26-41e5-bbfa-272d47865713.jpg'

    expect(unwrapAolImage(value)).toBe(expected)
  })

  it('should drop the link fragment', () => {
    const value = new URL(
      'https://hermes.media.transform.aol.com/607739c88aac7afba1fc7e637b7d96fb2505ab41/w_1200,c_scale,f_auto,q_auto/https://hermes.media.static.aol.com/media/2026/10/13/3118d62b-0056-3b21-89df-3c5bfec65cea/df11bbcb-4e26-41e5-bbfa-272d47865713.jpg#top',
    )
    const expected =
      'https://hermes.media.static.aol.com/media/2026/10/13/3118d62b-0056-3b21-89df-3c5bfec65cea/df11bbcb-4e26-41e5-bbfa-272d47865713.jpg'

    expect(unwrapAolImage(value)).toBe(expected)
  })

  it('should return undefined for a path with one segment before the source', () => {
    const value = new URL(
      'https://hermes.media.transform.aol.com/w_1200,c_scale,f_auto,q_auto/https://hermes.media.static.aol.com/media/2026/10/13/3118d62b-0056-3b21-89df-3c5bfec65cea/df11bbcb-4e26-41e5-bbfa-272d47865713.jpg',
    )

    expect(unwrapAolImage(value)).toBeUndefined()
  })

  it('should return undefined for a path with a segment before the signature', () => {
    const value = new URL(
      'https://hermes.media.transform.aol.com/media/607739c88aac7afba1fc7e637b7d96fb2505ab41/w_1200,c_scale,f_auto,q_auto/https://hermes.media.static.aol.com/media/2026/10/13/3118d62b-0056-3b21-89df-3c5bfec65cea/df11bbcb-4e26-41e5-bbfa-272d47865713.jpg',
    )

    expect(unwrapAolImage(value)).toBeUndefined()
  })

  it('should return undefined for a source without a scheme', () => {
    const value = new URL(
      'https://hermes.media.transform.aol.com/607739c88aac7afba1fc7e637b7d96fb2505ab41/w_1200,c_scale,f_auto,q_auto/media/2026/10/13/3118d62b-0056-3b21-89df-3c5bfec65cea/df11bbcb-4e26-41e5-bbfa-272d47865713.jpg',
    )

    expect(unwrapAolImage(value)).toBeUndefined()
  })
})
