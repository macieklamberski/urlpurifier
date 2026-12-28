import { describe, expect, it } from 'bun:test'
import { unwrapSublimeStore } from './sublimeStore.js'

describe('unwrapSublimeStore', () => {
  it('should extract the target', () => {
    const value = new URL(
      'http://f001.sublimestore.jp/trace.php?pr=prepare&sid=14544&aid=1905&itm=6043&drf=11187&bn=1&rd=http%3A%2F%2Fwww.example.com%2F13k%2F',
    )
    const expected = 'http://www.example.com/13k/'

    expect(unwrapSublimeStore(value)).toBe(expected)
  })

  it('should extract the target on the second host', () => {
    const value = new URL(
      'http://f002.sublimestore.jp/trace.php?pr=prepare&aid=2617&itm=8975&drf=15357&bn=1&rd=https%3A%2F%2Fwww.example.com%2F&pbsid=0',
    )
    const expected = 'https://www.example.com/'

    expect(unwrapSublimeStore(value)).toBe(expected)
  })

  it('should return undefined without a target', () => {
    const value = new URL('http://f001.sublimestore.jp/trace.php?pr=default&aid=1&drf=13&bn=1')

    expect(unwrapSublimeStore(value)).toBeUndefined()
  })

  it('should return undefined for another path', () => {
    const value = new URL(
      'http://f001.sublimestore.jp/login.php?rd=https%3A%2F%2Fwww.example.com%2F',
    )

    expect(unwrapSublimeStore(value)).toBeUndefined()
  })
})
