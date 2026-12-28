import { describe, expect, it } from 'bun:test'
import { unwrapHypothesisVia } from './hypothesisVia.js'

describe('unwrapHypothesisVia', () => {
  it('should extract the target after the first slash', () => {
    const value = new URL(
      'https://via.hypothes.is/https://example.com/textbooks/the-noba-collection',
    )
    const expected = 'https://example.com/textbooks/the-noba-collection'

    expect(unwrapHypothesisVia(value)).toBe(expected)
  })

  it('should keep the query of the target', () => {
    const value = new URL('https://via.hypothes.is/http://www.example.com/article?id=42')
    const expected = 'http://www.example.com/article?id=42'

    expect(unwrapHypothesisVia(value)).toBe(expected)
  })

  it('should return undefined for the home page', () => {
    const value = new URL('https://via.hypothes.is/')

    expect(unwrapHypothesisVia(value)).toBeUndefined()
  })

  it('should return undefined for other hosts', () => {
    const value = new URL('https://hypothes.is/https://example.com/article')

    expect(unwrapHypothesisVia(value)).toBeUndefined()
  })
})
