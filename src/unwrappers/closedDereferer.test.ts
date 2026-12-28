import { describe, expect, it } from 'bun:test'
import { unwrapClosedDereferer } from './closedDereferer.js'

describe('unwrapClosedDereferer', () => {
  it('should extract the target', () => {
    const value = new URL(
      'http://hiderefer.com/?https://www.example.com/index.php/Testing_for_Brute_Force_(OWASP-AT-004)',
    )
    const expected = 'https://www.example.com/index.php/Testing_for_Brute_Force_(OWASP-AT-004)'

    expect(unwrapClosedDereferer(value)).toBe(expected)
  })

  it('should extract the encoded target on dereferer.org', () => {
    const value = new URL(
      'http://www.dereferer.org/?http%3A%2F%2Fwww%2Eexample%2Ecom%2Fpolitik%2Fausland%2Fes%2Dgibt%2Dzwei%2Dprogramme%2D31386484%2Ehtml',
    )
    const expected = 'http://www.example.com/politik/ausland/es-gibt-zwei-programme-31386484.html'

    expect(unwrapClosedDereferer(value)).toBe(expected)
  })

  it('should extract the target on nullrefer.com', () => {
    const value = new URL('http://nullrefer.com/?http://www.example.com/2015/05/kursus-online.html')
    const expected = 'http://www.example.com/2015/05/kursus-online.html'

    expect(unwrapClosedDereferer(value)).toBe(expected)
  })

  it('should extract the target on anoney.com', () => {
    const value = new URL(
      'http://anoney.com/?http://www.example.com/apps/utilities/texter_portable',
    )
    const expected = 'http://www.example.com/apps/utilities/texter_portable'

    expect(unwrapClosedDereferer(value)).toBe(expected)
  })

  it('should extract the target of a link that names lik.cl twice', () => {
    const value = new URL('http://lik.cl/?http://lik.cl/?http://www.example.com/download')
    const expected = 'http://lik.cl/?http://www.example.com/download'

    expect(unwrapClosedDereferer(value)).toBe(expected)
  })

  it('should keep every param of a raw target', () => {
    const value = new URL('http://nullrefer.com/?http://www.example.com/product.php?id=3&page=2')
    const expected = 'http://www.example.com/product.php?id=3&page=2'

    expect(unwrapClosedDereferer(value)).toBe(expected)
  })

  it('should return undefined for the home page', () => {
    const value = new URL('https://dereferer.org/')

    expect(unwrapClosedDereferer(value)).toBeUndefined()
  })

  it('should return undefined for another path on the host', () => {
    const value = new URL('https://dereferer.org/contact/?https://www.example.com/page')

    expect(unwrapClosedDereferer(value)).toBeUndefined()
  })

  it('should return undefined for the shape on another host', () => {
    const value = new URL('https://www.example.org/?https://www.example.com/page')

    expect(unwrapClosedDereferer(value)).toBeUndefined()
  })
})
