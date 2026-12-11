import { describe, expect, it } from 'bun:test'
import { decodeParamValue, getParamValues } from './params.js'

describe('decodeParamValue', () => {
  it('should decode a form-encoded target with a + read as a space', () => {
    const value = 'https%3A%2F%2Fexample.com%2Fsearch%3Fq%3Dred+shoes'
    const expected = 'https://example.com/search?q=red shoes'

    expect(decodeParamValue(value)).toBe(expected)
  })

  it('should keep a + in an unencoded target', () => {
    const value = 'https://example.com/a+b/'
    const expected = 'https://example.com/a+b/'

    expect(decodeParamValue(value)).toBe(expected)
  })

  it('should keep a + in an unencoded protocol-relative target', () => {
    const value = '//example.com/a+b/'
    const expected = '//example.com/a+b/'

    expect(decodeParamValue(value)).toBe(expected)
  })

  it('should keep a + in an unencoded target without a scheme', () => {
    const value = 'example.com/a+b/'
    const expected = 'example.com/a+b/'

    expect(decodeParamValue(value)).toBe(expected)
  })

  it('should decode escapes in an unencoded target', () => {
    const value = 'https://example.com/caf%C3%A9+bar'
    const expected = 'https://example.com/café+bar'

    expect(decodeParamValue(value)).toBe(expected)
  })

  it('should read a + as a space in an unencoded target with plus set to space', () => {
    const value = 'https://example.com/a+b/'
    const expected = 'https://example.com/a b/'

    expect(decodeParamValue(value, 'space')).toBe(expected)
  })

  it('should keep a + in a form-encoded target with plus set to keep', () => {
    const value = 'https%3A%2F%2Fexample.com%2Fa+b'
    const expected = 'https://example.com/a+b'

    expect(decodeParamValue(value, 'keep')).toBe(expected)
  })

  it('should keep a malformed escape as written', () => {
    const value = 'https%3A%2F%2Fexample.com%2F100%zz'
    const expected = 'https://example.com/100%zz'

    expect(decodeParamValue(value)).toBe(expected)
  })

  it('should return an empty string for an empty value', () => {
    const value = ''
    const expected = ''

    expect(decodeParamValue(value)).toBe(expected)
  })
})

describe('getParamValues', () => {
  it('should return every value of a repeated param in order', () => {
    const value = new URL('https://redirect.example.com/?url=https%3A%2F%2Fexample.com%2Fa&url=b')
    const expected = ['https://example.com/a', 'b']

    expect(getParamValues(value, 'url')).toEqual(expected)
  })

  it('should match the param name in any case', () => {
    const value = new URL('https://redirect.example.com/?URL=https%3A%2F%2Fexample.com%2F')
    const expected = ['https://example.com/']

    expect(getParamValues(value, 'url')).toEqual(expected)
  })

  it('should keep a + in an unencoded target', () => {
    const value = new URL('https://redirect.example.com/?url=https://example.com/a+b/')
    const expected = ['https://example.com/a+b/']

    expect(getParamValues(value, 'url')).toEqual(expected)
  })

  it('should read a + as plus says', () => {
    const value = new URL('https://redirect.example.com/?url=https://example.com/a+b/')
    const expected = ['https://example.com/a b/']

    expect(getParamValues(value, 'url', 'space')).toEqual(expected)
  })

  it('should keep an empty value', () => {
    const value = new URL('https://redirect.example.com/?url=&url=https%3A%2F%2Fexample.com%2F')
    const expected = ['', 'https://example.com/']

    expect(getParamValues(value, 'url')).toEqual(expected)
  })

  it('should return an empty list when the param is missing', () => {
    const value = new URL('https://redirect.example.com/?target=https%3A%2F%2Fexample.com%2F')

    expect(getParamValues(value, 'url')).toHaveLength(0)
  })
})
