import { describe, expect, it } from 'bun:test'
import { unwrapFeishu } from './feishu.js'

describe('unwrapFeishu', () => {
  it('should extract a percent-encoded target', () => {
    const value = new URL(
      'https://security.feishu.cn/link/safety?target=https%3A%2F%2Fwww.example.com%2Fcart%2F50996023689519%3A1%3Fdiscount%3DA1695Cable&scene=ccm&logParams=%7B%22location%22%3A%22ccm_sheet%22%7D&lang=en-US&from=from_parent_sheet',
    )
    const expected = 'https://www.example.com/cart/50996023689519:1?discount=A1695Cable'

    expect(unwrapFeishu(value)).toBe(expected)
  })

  it('should extract a raw target', () => {
    const value = new URL(
      'https://security.feishu.cn/link/safety?target=https://example.com/validator/552061&scene=ccm&logParams={',
    )
    const expected = 'https://example.com/validator/552061'

    expect(unwrapFeishu(value)).toBe(expected)
  })

  it('should return undefined for a target that is not http', () => {
    const value = new URL(
      'https://security.feishu.cn/link/safety?target=mailto:user@example.com&scene=ccm',
    )

    expect(unwrapFeishu(value)).toBeUndefined()
  })

  it('should return undefined for an empty target', () => {
    const value = new URL('http://security.feishu.cn/link/safety?target=&scene=ccm')

    expect(unwrapFeishu(value)).toBeUndefined()
  })

  it('should return undefined for another path', () => {
    const value = new URL('https://security.feishu.cn/link?target=https://example.com/')

    expect(unwrapFeishu(value)).toBeUndefined()
  })

  it('should return undefined for a workspace on another subdomain', () => {
    const value = new URL('https://example.feishu.cn/link/safety?target=https://example.com/')

    expect(unwrapFeishu(value)).toBeUndefined()
  })
})
