import { describe, expect, it } from 'bun:test'
import { unwrapRemovePaywall } from './removePaywall.js'

describe('unwrapRemovePaywall', () => {
  it('should extract the target from the search page', () => {
    const value = new URL(
      'https://www.removepaywall.com/search?url=https://www.example.com/magazine/2024/11/11/among-the-preppers',
    )
    const expected = 'https://www.example.com/magazine/2024/11/11/among-the-preppers'

    expect(unwrapRemovePaywall(value)).toBe(expected)
  })

  it('should extract a target after the first slash', () => {
    const value = new URL('https://removepaywalls.com/https://www.example.com/2026/02/23/ai-deal')
    const expected = 'https://www.example.com/2026/02/23/ai-deal'

    expect(unwrapRemovePaywall(value)).toBe(expected)
  })

  it('should extract a path target written with one slash', () => {
    const value = new URL('https://www.removepaywall.com/https:/example.com/article/story-5772104')
    const expected = 'https:/example.com/article/story-5772104'

    expect(unwrapRemovePaywall(value)).toBe(expected)
  })

  it('should return undefined for the search page without url', () => {
    const value = new URL('https://www.removepaywall.com/search')

    expect(unwrapRemovePaywall(value)).toBeUndefined()
  })

  it('should return undefined for the home page', () => {
    const value = new URL('https://www.removepaywall.com/')

    expect(unwrapRemovePaywall(value)).toBeUndefined()
  })

  it('should return undefined for other hosts', () => {
    const value = new URL('https://example.com/https://www.example.org/story')

    expect(unwrapRemovePaywall(value)).toBeUndefined()
  })
})
