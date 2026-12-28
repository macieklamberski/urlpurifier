import { describe, expect, it } from 'bun:test'
import { unwrapSciHub } from './sciHub.js'

const hosts = ['sci-hub.cc', 'sci-hub.do', 'sci-hub.ru', 'sci-hub.se', 'sci-hub.st', 'sci-hub.tw']

describe('unwrapSciHub', () => {
  it('should extract an address after the first slash', () => {
    const value = new URL('https://sci-hub.st/https://doi.org/10.1002/9780470122464.ch4')
    const expected = 'https://doi.org/10.1002/9780470122464.ch4'

    expect(unwrapSciHub(value)).toBe(expected)
  })

  it('should keep the query of the address', () => {
    const value = new URL('https://sci-hub.tw/https://www.example.com/stable/1054452?seq=1')
    const expected = 'https://www.example.com/stable/1054452?seq=1'

    expect(unwrapSciHub(value)).toBe(expected)
  })

  it('should turn a bare DOI into its doi.org address', () => {
    const value = new URL('https://sci-hub.se/10.1177/0022343317718773')
    const expected = 'https://doi.org/10.1177/0022343317718773'

    expect(unwrapSciHub(value)).toBe(expected)
  })

  it('should keep a slash inside a DOI', () => {
    const value = new URL('https://sci-hub.se/10.1093/oxartj/19.2.3')
    const expected = 'https://doi.org/10.1093/oxartj/19.2.3'

    expect(unwrapSciHub(value)).toBe(expected)
  })

  it.each(hosts)('should extract the target on %s', (host) => {
    const value = new URL(`https://${host}/10.1126/science.8235615`)
    const expected = 'https://doi.org/10.1126/science.8235615'

    expect(unwrapSciHub(value)).toBe(expected)
  })

  it('should return undefined for the home page', () => {
    const value = new URL('https://sci-hub.se/')

    expect(unwrapSciHub(value)).toBeUndefined()
  })

  it('should return undefined for a DOI prefix without a suffix', () => {
    const value = new URL('https://sci-hub.se/10.1177/')

    expect(unwrapSciHub(value)).toBeUndefined()
  })

  it('should return undefined for another path on the host', () => {
    const value = new URL('https://sci-hub.se/about')

    expect(unwrapSciHub(value)).toBeUndefined()
  })

  it('should return undefined for other hosts', () => {
    const value = new URL('https://example.com/10.1177/0022343317718773')

    expect(unwrapSciHub(value)).toBeUndefined()
  })
})
