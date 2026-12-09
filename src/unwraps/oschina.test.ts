import { describe, expect, it } from 'bun:test'
import { unwrapOschina } from './oschina.js'

describe('unwrapOschina', () => {
  it('should extract a percent-encoded target from url param', () => {
    const value = new URL(
      'https://www.oschina.net/action/GoToLink?url=https%3A%2F%2Fexample.com%2Fwhats-new',
    )
    const expected = 'https://example.com/whats-new'

    expect(unwrapOschina(value)).toBe(expected)
  })

  it('should extract a raw target from url param', () => {
    const value = new URL(
      'https://www.oschina.net/action/GoToLink?url=https://example.com/cn/corporate-information',
    )
    const expected = 'https://example.com/cn/corporate-information'

    expect(unwrapOschina(value)).toBe(expected)
  })

  it('should keep a fragment encoded in the target', () => {
    const value = new URL(
      'https://www.oschina.net/action/GoToLink?url=https%3A%2F%2Fexample.com%2Farchive%2F2022.php%232022-12-08-1',
    )
    const expected = 'https://example.com/archive/2022.php#2022-12-08-1'

    expect(unwrapOschina(value)).toBe(expected)
  })

  it('should return undefined when url param is missing', () => {
    const value = new URL('https://www.oschina.net/action/GoToLink?from=example')

    expect(unwrapOschina(value)).toBeUndefined()
  })

  it('should return undefined for the login return url', () => {
    const value = new URL(
      'https://www.oschina.net/home/login?goto_page=http%3A%2F%2Fwww.oschina.net%2Fnews%2F76286%2Ffacebook-fasttex',
    )

    expect(unwrapOschina(value)).toBeUndefined()
  })

  it('should return undefined for another path carrying url param', () => {
    const value = new URL('https://www.oschina.net/action/visit?url=https%3A%2F%2Fexample.com%2F')

    expect(unwrapOschina(value)).toBeUndefined()
  })

  it('should return undefined for non-OSChina hosts', () => {
    const value = new URL('https://example.com/action/GoToLink?url=https%3A%2F%2Fexample.org%2F')

    expect(unwrapOschina(value)).toBeUndefined()
  })

  it('should return undefined for a lookalike host', () => {
    const value = new URL(
      'https://www.exampleoschina.net/action/GoToLink?url=https%3A%2F%2Fexample.com%2F',
    )

    expect(unwrapOschina(value)).toBeUndefined()
  })
})
