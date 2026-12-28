import { describe, expect, it } from 'bun:test'
import { unwrapWindowsLiveShare } from './windowsLiveShare.js'

describe('unwrapWindowsLiveShare', () => {
  it('should extract the page', () => {
    const value = new URL(
      'http://profile.live.com/badge?url=http%3A%2F%2Fwww.example.com%2Fhealth-topics%2Fquit-smoking-1',
    )
    const expected = 'http://www.example.com/health-topics/quit-smoking-1'

    expect(unwrapWindowsLiveShare(value)).toBe(expected)
  })

  it('should extract the page with the trailing slash', () => {
    const value = new URL(
      'http://profile.live.com/badge/?url=https%3A%2F%2Fwww.example.com%2Felection-february-23-2025&title=ELECTION&description=The',
    )
    const expected = 'https://www.example.com/election-february-23-2025'

    expect(unwrapWindowsLiveShare(value)).toBe(expected)
  })

  it('should return undefined for a page held only in the title', () => {
    const value = new URL('http://profile.live.com/badge/?title=http%3A%2F%2Fwww.example.com%2F')

    expect(unwrapWindowsLiveShare(value)).toBeUndefined()
  })

  it('should return undefined for a path below the form', () => {
    const value = new URL('http://profile.live.com/badge/x?url=http%3A%2F%2Fwww.example.com%2F')

    expect(unwrapWindowsLiveShare(value)).toBeUndefined()
  })

  it('should return undefined for the form below another path', () => {
    const value = new URL('http://profile.live.com/x/badge?url=http%3A%2F%2Fwww.example.com%2F')

    expect(unwrapWindowsLiveShare(value)).toBeUndefined()
  })

  it('should return undefined for the shape on another host', () => {
    const value = new URL('http://www.example.org/badge?url=http%3A%2F%2Fwww.example.com%2F')

    expect(unwrapWindowsLiveShare(value)).toBeUndefined()
  })
})
