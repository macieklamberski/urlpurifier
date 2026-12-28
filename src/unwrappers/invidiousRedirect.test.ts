import { describe, expect, it } from 'bun:test'
import { unwrapInvidiousRedirect } from './invidiousRedirect.js'

describe('unwrapInvidiousRedirect', () => {
  it('should point a watch link at YouTube', () => {
    const value = new URL('https://redirect.invidious.io/watch?v=YE7VzlLtp-4')
    const expected = 'https://www.youtube.com/watch?v=YE7VzlLtp-4'

    expect(unwrapInvidiousRedirect(value)).toBe(expected)
  })

  it('should keep the start time of a watch link', () => {
    const value = new URL('https://redirect.invidious.io/watch?v=YE7VzlLtp-4&t=42')
    const expected = 'https://www.youtube.com/watch?v=YE7VzlLtp-4&t=42'

    expect(unwrapInvidiousRedirect(value)).toBe(expected)
  })

  it('should point a short link at YouTube', () => {
    const value = new URL('https://redirect.invidious.io/Yh0AhrY9GjA')
    const expected = 'https://youtu.be/Yh0AhrY9GjA'

    expect(unwrapInvidiousRedirect(value)).toBe(expected)
  })

  it('should keep the start time of a short link', () => {
    const value = new URL('https://redirect.invidious.io/Yh0AhrY9GjA?t=42')
    const expected = 'https://youtu.be/Yh0AhrY9GjA?t=42'

    expect(unwrapInvidiousRedirect(value)).toBe(expected)
  })

  it('should return undefined for a watch link without a video', () => {
    const value = new URL('https://redirect.invidious.io/watch')

    expect(unwrapInvidiousRedirect(value)).toBeUndefined()
  })

  it('should return undefined for a path that is no video', () => {
    const value = new URL('https://redirect.invidious.io/feed/popular')

    expect(unwrapInvidiousRedirect(value)).toBeUndefined()
  })

  it('should return undefined for the settings page', () => {
    const value = new URL('https://redirect.invidious.io/preferences')

    expect(unwrapInvidiousRedirect(value)).toBeUndefined()
  })

  it('should return undefined for the chooser itself', () => {
    const value = new URL('https://redirect.invidious.io/')

    expect(unwrapInvidiousRedirect(value)).toBeUndefined()
  })

  it('should return undefined on another host', () => {
    const value = new URL('https://example.com/watch?v=YE7VzlLtp-4')

    expect(unwrapInvidiousRedirect(value)).toBeUndefined()
  })
})
