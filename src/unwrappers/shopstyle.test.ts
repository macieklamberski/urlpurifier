import { describe, expect, it } from 'bun:test'
import { unwrapShopstyle } from './shopstyle.js'

describe('unwrapShopstyle', () => {
  it('should extract the target', () => {
    const value = new URL(
      'http://api.shopstyle.com/action/apiVisitRetailer?url=http%3A%2F%2Fwww.example.com%2Fproduct%2Fmrs.%2Balways%2Bright%2Bmug.do&pid=uid3801-25320651-65',
    )
    const expected = 'http://www.example.com/product/mrs.+always+right+mug.do'

    expect(unwrapShopstyle(value)).toBe(expected)
  })

  it('should extract the target on the main site', () => {
    const value = new URL(
      'https://www.shopstyle.com/action/apiVisitRetailer?url=https%3A%2F%2Fwww.example.com%2Fbowls-set-of-3%2Fs391173&pid=uid7296-45505298-85',
    )
    const expected = 'https://www.example.com/bowls-set-of-3/s391173'

    expect(unwrapShopstyle(value)).toBe(expected)
  })

  it('should return undefined for a link without a target', () => {
    const value = new URL(
      'http://api.shopstyle.com/action/apiVisitRetailer?pid=uid3801-25320651-65&id=443512376',
    )

    expect(unwrapShopstyle(value)).toBeUndefined()
  })

  it('should return undefined for another path on the host', () => {
    const value = new URL(
      'http://api.shopstyle.com/action/apiSearch?url=http%3A%2F%2Fwww.example.com%2F',
    )

    expect(unwrapShopstyle(value)).toBeUndefined()
  })

  it('should return undefined for the shape on another host', () => {
    const value = new URL(
      'http://www.example.org/action/apiVisitRetailer?url=http%3A%2F%2Fwww.example.com%2F',
    )

    expect(unwrapShopstyle(value)).toBeUndefined()
  })
})
