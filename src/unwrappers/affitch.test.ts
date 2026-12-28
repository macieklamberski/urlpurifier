import { describe, expect, it } from 'bun:test'
import { unwrapAffitch } from './affitch.js'

describe('unwrapAffitch', () => {
  it('should extract the target', () => {
    const value = new URL(
      'https://c.affitch.com/?ref=F49FZ4M2MAKX&url=https%3A%2F%2Fwww.example.com%2Fproducts%2Fmetroy-ultra',
    )
    const expected = 'https://www.example.com/products/metroy-ultra'

    expect(unwrapAffitch(value)).toBe(expected)
  })

  it('should leave the source out of a raw target', () => {
    const value = new URL(
      'https://c.affitch.com/?ref=PNDFTC7WR6TT&url=https://www.example.com/products/a1-3d?variant=44274075074788&source=pochipp-a1',
    )
    const expected = 'https://www.example.com/products/a1-3d?variant=44274075074788'

    expect(unwrapAffitch(value)).toBe(expected)
  })

  it('should return undefined without a target', () => {
    const value = new URL('https://c.affitch.com/?ref=PRYZZVZCJMVG')

    expect(unwrapAffitch(value)).toBeUndefined()
  })

  it('should return undefined for another path', () => {
    const value = new URL('https://c.affitch.com/login?url=https%3A%2F%2Fwww.example.com%2F')

    expect(unwrapAffitch(value)).toBeUndefined()
  })
})
