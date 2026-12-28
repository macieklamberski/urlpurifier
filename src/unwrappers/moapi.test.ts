import { describe, expect, it } from 'bun:test'
import { unwrapMoapi } from './moapi.js'

describe('unwrapMoapi', () => {
  it('should extract the target with its query', () => {
    const value = new URL(
      'http://l.moapi.net/https://headlines.yahoo.co.jp/hl?a=20200420-00000041-tospoweb-ent',
    )
    const expected = 'https://headlines.yahoo.co.jp/hl?a=20200420-00000041-tospoweb-ent'

    expect(unwrapMoapi(value)).toBe(expected)
  })

  it('should extract an http target', () => {
    const value = new URL('http://l.moapi.net/http://www.example.com/page.html')
    const expected = 'http://www.example.com/page.html'

    expect(unwrapMoapi(value)).toBe(expected)
  })

  it('should decode an encoded target', () => {
    const value = new URL('http://l.moapi.net/https%3A%2F%2Fwww.example.com%2Fpage%3Fa%3D1')
    const expected = 'https://www.example.com/page?a=1'

    expect(unwrapMoapi(value)).toBe(expected)
  })

  it('should return undefined for the home page', () => {
    const value = new URL('http://l.moapi.net/')

    expect(unwrapMoapi(value)).toBeUndefined()
  })

  it('should return undefined for a path without a scheme', () => {
    const value = new URL('http://l.moapi.net/about.html')

    expect(unwrapMoapi(value)).toBeUndefined()
  })

  it('should return undefined for a target behind another segment', () => {
    const value = new URL('http://l.moapi.net/about/http://www.example.com/page.html')

    expect(unwrapMoapi(value)).toBeUndefined()
  })

  it('should return undefined for the shape on another host', () => {
    const value = new URL('http://www.example.org/http://www.example.com/page.html')

    expect(unwrapMoapi(value)).toBeUndefined()
  })
})
