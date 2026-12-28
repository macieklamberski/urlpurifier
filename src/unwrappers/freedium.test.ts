import { describe, expect, it } from 'bun:test'
import { unwrapFreedium } from './freedium.js'

describe('unwrapFreedium', () => {
  it('should extract the target after the first slash', () => {
    const value = new URL('https://freedium.cfd/https://blog.example.com/qdrant-64-e299336a0aa6')
    const expected = 'https://blog.example.com/qdrant-64-e299336a0aa6'

    expect(unwrapFreedium(value)).toBe(expected)
  })

  it('should extract the target on the mirror', () => {
    const value = new URL('https://freedium-mirror.cfd/https://medium.com/p/e299336a0aa6')
    const expected = 'https://medium.com/p/e299336a0aa6'

    expect(unwrapFreedium(value)).toBe(expected)
  })

  it('should return undefined for the home page', () => {
    const value = new URL('https://freedium.cfd/')

    expect(unwrapFreedium(value)).toBeUndefined()
  })

  it('should return undefined for other hosts', () => {
    const value = new URL('https://example.com/https://medium.com/p/e299336a0aa6')

    expect(unwrapFreedium(value)).toBeUndefined()
  })
})
