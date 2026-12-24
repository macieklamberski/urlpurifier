import { describe, expect, it } from 'bun:test'
import { unwrapWeibo } from './weibo.js'

describe('unwrapWeibo', () => {
  it('should extract a percent-encoded target', () => {
    const value = new URL(
      'http://weibo.cn/sinaurl?u=http%3A%2F%2Fexample.com%2FzOwKIZt&ep=ApX5nF72T%2C2983719344&pos=1&url_type=1&object_type=&wm=3333_2001&s2w=m',
    )
    const expected = 'http://example.com/zOwKIZt'

    expect(unwrapWeibo(value)).toBe(expected)
  })

  it('should extract a raw target', () => {
    const value = new URL(
      'https://weibo.cn/sinaurl?u=https://www.example.com/cn/corporate-information',
    )
    const expected = 'https://www.example.com/cn/corporate-information'

    expect(unwrapWeibo(value)).toBe(expected)
  })

  it('should keep escapes and the fragment of the target', () => {
    const value = new URL(
      'https://weibo.cn/sinaurl?u=https%3A%2F%2Fexample.com%2FAmstetten%2520N%25C3%2596%3Fscene%3D21%23redirect',
    )
    const expected = 'https://example.com/Amstetten%20N%C3%96?scene=21#redirect'

    expect(unwrapWeibo(value)).toBe(expected)
  })

  it('should extract target from toasturl param', () => {
    const value = new URL(
      'https://weibo.cn/sinaurl?toasturl=https://www.example.com/cn/corporate-information',
    )
    const expected = 'https://www.example.com/cn/corporate-information'

    expect(unwrapWeibo(value)).toBe(expected)
  })

  it('should return undefined when the param is missing', () => {
    const value = new URL('https://weibo.cn/sinaurl?pos=1')

    expect(unwrapWeibo(value)).toBeUndefined()
  })

  it('should return undefined for another path', () => {
    const value = new URL('https://weibo.cn/search?u=https%3A%2F%2Fexample.com%2F')

    expect(unwrapWeibo(value)).toBeUndefined()
  })

  it('should return undefined for another subdomain', () => {
    const value = new URL('https://m.weibo.cn/sinaurl?u=https%3A%2F%2Fexample.com%2F')

    expect(unwrapWeibo(value)).toBeUndefined()
  })
})
