import { describe, expect, it } from 'bun:test'
import { unwrapQqSupport } from './qqSupport.js'

describe('unwrapQqSupport', () => {
  it('should extract a raw target from jump param', () => {
    const value = new URL(
      'https://support.qq.com/products/322047/link-jump?jump=https://example.com/cn/corporate-information',
    )
    const expected = 'https://example.com/cn/corporate-information'

    expect(unwrapQqSupport(value)).toBe(expected)
  })

  it('should extract a percent-encoded target', () => {
    const value = new URL(
      'https://support.qq.com/products/297045/link-jump?jump=https%3A%2F%2Fexample.com%2Fmine%3Fsource%3Dincoming_webhook',
    )
    const expected = 'https://example.com/mine?source=incoming_webhook'

    expect(unwrapQqSupport(value)).toBe(expected)
  })

  it('should extract target on txc.qq.com', () => {
    const value = new URL(
      'https://txc.qq.com/products/606094/link-jump?jump=https%3A%2F%2Fexample.com%2Fscripts',
    )
    const expected = 'https://example.com/scripts'

    expect(unwrapQqSupport(value)).toBe(expected)
  })

  it('should extract target from the embedded phone page', () => {
    const value = new URL(
      'https://txc.qq.com/embed/phone/606094/link-jump?jump=https%3A%2F%2Fexample.com%2Fscripts',
    )
    const expected = 'https://example.com/scripts'

    expect(unwrapQqSupport(value)).toBe(expected)
  })

  it('should return undefined when jump param is missing', () => {
    const value = new URL('https://support.qq.com/products/322047/link-jump')

    expect(unwrapQqSupport(value)).toBeUndefined()
  })

  it('should return undefined for another page of a product', () => {
    const value = new URL(
      'https://support.qq.com/products/322047/faqs-more?jump=https%3A%2F%2Fexample.com%2F',
    )

    expect(unwrapQqSupport(value)).toBeUndefined()
  })

  it('should return undefined for a segment before the path', () => {
    const value = new URL(
      'https://support.qq.com/x/products/322047/link-jump?jump=https%3A%2F%2Fexample.com%2F',
    )

    expect(unwrapQqSupport(value)).toBeUndefined()
  })

  it('should return undefined for a segment after the path', () => {
    const value = new URL(
      'https://support.qq.com/products/322047/link-jump/x?jump=https%3A%2F%2Fexample.com%2F',
    )

    expect(unwrapQqSupport(value)).toBeUndefined()
  })

  it('should return undefined for another host', () => {
    const value = new URL(
      'https://example.com/products/322047/link-jump?jump=https%3A%2F%2Fexample.org%2F',
    )

    expect(unwrapQqSupport(value)).toBeUndefined()
  })
})
