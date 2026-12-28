import { describe, expect, it } from 'bun:test'
import { unwrapDereferer } from './dereferer.js'

describe('unwrapDereferer', () => {
  it('should extract the target', () => {
    const value = new URL('https://anon.to/?https://www.example.com/plugins/code-snippets/')
    const expected = 'https://www.example.com/plugins/code-snippets/'

    expect(unwrapDereferer(value)).toBe(expected)
  })

  it('should extract the target on anonym.es', () => {
    const value = new URL('https://anonym.es/?http://www.example.com/sports/mma/')
    const expected = 'http://www.example.com/sports/mma/'

    expect(unwrapDereferer(value)).toBe(expected)
  })

  it('should extract the target on hide.espiv.net', () => {
    const value = new URL(
      'https://hide.espiv.net/?https://blogger.googleusercontent.com/img/b/R29vZ2xl/s1600/afpkf1.jpg',
    )
    const expected = 'https://blogger.googleusercontent.com/img/b/R29vZ2xl/s1600/afpkf1.jpg'

    expect(unwrapDereferer(value)).toBe(expected)
  })

  it('should extract the target on hiderefer.com', () => {
    const value = new URL(
      'http://hiderefer.com/?https://www.example.com/index.php/Testing_for_Brute_Force_(OWASP-AT-004)',
    )
    const expected = 'https://www.example.com/index.php/Testing_for_Brute_Force_(OWASP-AT-004)'

    expect(unwrapDereferer(value)).toBe(expected)
  })

  it('should extract the target on nullrefer.com', () => {
    const value = new URL('http://nullrefer.com/?http://www.example.com/2015/05/kursus-online.html')
    const expected = 'http://www.example.com/2015/05/kursus-online.html'

    expect(unwrapDereferer(value)).toBe(expected)
  })

  it('should keep every param of a raw target', () => {
    const value = new URL('https://anon.to/?https://www.example.com/page?a=1&b=2')
    const expected = 'https://www.example.com/page?a=1&b=2'

    expect(unwrapDereferer(value)).toBe(expected)
  })

  it('should decode an encoded target', () => {
    const value = new URL('https://anon.to/?https%3A%2F%2Fwww.example.com%2Fpage%3Fa%3D1%26b%3D2')
    const expected = 'https://www.example.com/page?a=1&b=2'

    expect(unwrapDereferer(value)).toBe(expected)
  })

  it('should return undefined for the home page', () => {
    const value = new URL('https://anon.to/')

    expect(unwrapDereferer(value)).toBeUndefined()
  })

  it('should return undefined for another path on the host', () => {
    const value = new URL('https://anon.to/about?https://www.example.com/page')

    expect(unwrapDereferer(value)).toBeUndefined()
  })

  it('should return undefined for the shape on another host', () => {
    const value = new URL('https://www.example.org/?https://www.example.com/page')

    expect(unwrapDereferer(value)).toBeUndefined()
  })
})
