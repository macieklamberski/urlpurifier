import { describe, expect, it } from 'bun:test'
import { unwrapTaringa } from './taringa.js'

describe('unwrapTaringa', () => {
  it('should extract the target', () => {
    const value = new URL(
      'http://links.itaringa.net/go?http://www.example.com/2012/05/24/arboles-de-colores/jacaranda/%22',
    )
    const expected = 'http://www.example.com/2012/05/24/arboles-de-colores/jacaranda/%22'

    expect(unwrapTaringa(value)).toBe(expected)
  })

  it('should keep every param of a raw target', () => {
    const value = new URL('http://links.itaringa.net/go?http://www.example.com/page?a=1&b=2')
    const expected = 'http://www.example.com/page?a=1&b=2'

    expect(unwrapTaringa(value)).toBe(expected)
  })

  it('should return undefined for a link without a target', () => {
    const value = new URL('http://links.itaringa.net/go')

    expect(unwrapTaringa(value)).toBeUndefined()
  })

  it('should return undefined for another path on the host', () => {
    const value = new URL('http://links.itaringa.net/about?http://www.example.com/')

    expect(unwrapTaringa(value)).toBeUndefined()
  })

  it('should return undefined for the shape on another host', () => {
    const value = new URL('http://www.example.org/go?http://www.example.com/')

    expect(unwrapTaringa(value)).toBeUndefined()
  })
})
