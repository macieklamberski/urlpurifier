import { describe, expect, it } from 'bun:test'
import { unwrapQqPc } from './qqPc.js'

describe('unwrapQqPc', () => {
  const pfurlValues = [
    'https://c.pc.qq.com/middlem.html?pfurl=https%3A%2F%2Fexample.com%2Fposts%2Fbinding%2F&pfuin=1&pfto=qq.msg&type=0&gjlevel=15&gjsublevel=2804&iscontinue=0',
    'https://c.pc.qq.com/middleb.html?pfurl=https%3A%2F%2Fexample.com%2Fposts%2Fbinding%2F',
    'https://c.pc.qq.com/middlect.html?pfurl=https%3A%2F%2Fexample.com%2Fposts%2Fbinding%2F',
  ]
  const urlValues = [
    'https://c.pc.qq.com/pc.html?url=https%3A%2F%2Fexample.com%2Fposts%2Fbinding%2F',
    'https://c.pc.qq.com/ios.html?url=https%3A%2F%2Fexample.com%2Fposts%2Fbinding%2F&level=14&sublevel=1',
    'https://c.pc.qq.com/android.html?url=https%3A%2F%2Fexample.com%2Fposts%2Fbinding%2F',
  ]

  it.each(pfurlValues)('should extract target from pfurl param of %s', (value) => {
    const expected = 'https://example.com/posts/binding/'

    expect(unwrapQqPc(new URL(value))).toBe(expected)
  })

  it.each(urlValues)('should extract target from url param of %s', (value) => {
    const expected = 'https://example.com/posts/binding/'

    expect(unwrapQqPc(new URL(value))).toBe(expected)
  })

  it('should extract a raw target', () => {
    const value = new URL(
      'https://c.pc.qq.com/middlem.html?pfurl=https://example.com/cn/corporate-information',
    )
    const expected = 'https://example.com/cn/corporate-information'

    expect(unwrapQqPc(value)).toBe(expected)
  })

  it('should return undefined when the param is missing', () => {
    const value = new URL('https://c.pc.qq.com/middlem.html?pfuin=1')

    expect(unwrapQqPc(value)).toBeUndefined()
  })

  it('should return undefined for another path carrying url param', () => {
    const value = new URL('https://c.pc.qq.com/report?url=https%3A%2F%2Fexample.com%2F')

    expect(unwrapQqPc(value)).toBeUndefined()
  })

  it('should return undefined for another host', () => {
    const value = new URL('https://example.com/middlem.html?pfurl=https%3A%2F%2Fexample.org%2F')

    expect(unwrapQqPc(value)).toBeUndefined()
  })
})
