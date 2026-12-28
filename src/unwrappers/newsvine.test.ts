import { describe, expect, it } from 'bun:test'
import { unwrapNewsvine } from './newsvine.js'

describe('unwrapNewsvine', () => {
  it('should extract an unencoded page', () => {
    const value = new URL(
      'http://www.newsvine.com/_tools/seed&save?u=http://www.example.com/?p=2016&h=Day+351%3A++Self-Deprivation+Sucks',
    )
    const expected = 'http://www.example.com/?p=2016'

    expect(unwrapNewsvine(value)).toBe(expected)
  })

  it('should extract an encoded page', () => {
    const value = new URL(
      'http://www.newsvine.com/_tools/seed&save?u=https%3A%2F%2Fexample.com%2F%3Fp%3D74&h=Societal%20Consequences',
    )
    const expected = 'https://example.com/?p=74'

    expect(unwrapNewsvine(value)).toBe(expected)
  })

  it('should extract the page after a space before the param', () => {
    const value = new URL(
      'http://www.newsvine.com/_tools/seed&save?%20u=http://www.example.com/2010/09/hyundai-comes-up-big/',
    )
    const expected = 'http://www.example.com/2010/09/hyundai-comes-up-big/'

    expect(unwrapNewsvine(value)).toBe(expected)
  })

  it('should drop the title written into the url param', () => {
    const value = new URL(
      'http://www.newsvine.com/_tools/seed&save?url=https://example.com/2011/06/30/a-tale-of-two-africas/;title=Kofi',
    )
    const expected = 'https://example.com/2011/06/30/a-tale-of-two-africas/'

    expect(unwrapNewsvine(value)).toBe(expected)
  })

  it('should extract the page without the save suffix', () => {
    const value = new URL(
      'http://www.newsvine.com/_tools/seed?popoff=0&u=http://example.com/blog/cns!51D422724DA197CB!9540.entry',
    )
    const expected = 'http://example.com/blog/cns!51D422724DA197CB!9540.entry'

    expect(unwrapNewsvine(value)).toBe(expected)
  })

  it('should extract the page of a wine link', () => {
    const value = new URL(
      'http://www.newsvine.com/_wine/save?u=http://www.example.com/2010/09/26/hyundai-comes-up-big/&h=Hyundai+comes+up+big',
    )
    const expected = 'http://www.example.com/2010/09/26/hyundai-comes-up-big/'

    expect(unwrapNewsvine(value)).toBe(expected)
  })

  it('should return undefined without a page', () => {
    const value = new URL('http://www.newsvine.com/_tools/seed&save?h=Day+351')

    expect(unwrapNewsvine(value)).toBeUndefined()
  })

  it('should return undefined for another path', () => {
    const value = new URL('http://www.newsvine.com/_tools/user/login?url=http://example.com/')

    expect(unwrapNewsvine(value)).toBeUndefined()
  })
})
