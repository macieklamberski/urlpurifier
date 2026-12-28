import { describe, expect, it } from 'bun:test'
import { unwrapNiftyClink } from './niftyClink.js'

describe('unwrapNiftyClink', () => {
  it('should extract the target', () => {
    const value = new URL('http://clink.nifty.com/r/www/sc_bsite?http://www.example.com/')
    const expected = 'http://www.example.com/'

    expect(unwrapNiftyClink(value)).toBe(expected)
  })

  it('should extract the target behind a trailing slash', () => {
    const value = new URL(
      'http://clink.nifty.com/r/support/manual/?http://qa.nifty.com/cs/catalog/faq_qa/qid_11736/1.htm',
    )
    const expected = 'http://qa.nifty.com/cs/catalog/faq_qa/qid_11736/1.htm'

    expect(unwrapNiftyClink(value)).toBe(expected)
  })

  it('should keep every param of a raw target', () => {
    const value = new URL(
      'http://clink.nifty.com/r/www/sc_bsite?http://www.example.com/page?a=1&b=2',
    )
    const expected = 'http://www.example.com/page?a=1&b=2'

    expect(unwrapNiftyClink(value)).toBe(expected)
  })

  it('should return undefined for a link without a target', () => {
    const value = new URL('http://clink.nifty.com/r/www/sc_bsite')

    expect(unwrapNiftyClink(value)).toBeUndefined()
  })

  it('should return undefined for a path without a link name', () => {
    const value = new URL('http://clink.nifty.com/r/?http://www.example.com/')

    expect(unwrapNiftyClink(value)).toBeUndefined()
  })

  it('should return undefined for the counter below another path', () => {
    const value = new URL('http://clink.nifty.com/x/r/www/sc_bsite?http://www.example.com/')

    expect(unwrapNiftyClink(value)).toBeUndefined()
  })

  it('should return undefined for the shape on another host', () => {
    const value = new URL('http://www.example.org/r/www/sc_bsite?http://www.example.com/')

    expect(unwrapNiftyClink(value)).toBeUndefined()
  })
})
