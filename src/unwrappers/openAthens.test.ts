import { describe, expect, it } from 'bun:test'
import { unwrapOpenAthens } from './openAthens.js'

describe('unwrapOpenAthens', () => {
  it('should extract the target', () => {
    const value = new URL('https://go.openathens.net/redirector/usj.es?url=https://www.scopus.com')
    const expected = 'https://www.scopus.com'

    expect(unwrapOpenAthens(value)).toBe(expected)
  })

  it('should extract an encoded target', () => {
    const value = new URL(
      'https://go.openathens.net/redirector/curtin.edu.au?url=https%3A%2F%2Fwww.bloomsburyvideolibrary.com%2Fhome',
    )
    const expected = 'https://www.bloomsburyvideolibrary.com/home'

    expect(unwrapOpenAthens(value)).toBe(expected)
  })

  it('should return undefined without a target', () => {
    const value = new URL('https://go.openathens.net/redirector/usj.es')

    expect(unwrapOpenAthens(value)).toBeUndefined()
  })

  it('should return undefined for a path under the library', () => {
    const value = new URL(
      'https://go.openathens.net/redirector/usj.es/login?url=https://www.scopus.com',
    )

    expect(unwrapOpenAthens(value)).toBeUndefined()
  })

  it('should return undefined for a prefixed path', () => {
    const value = new URL(
      'https://go.openathens.net/x/redirector/usj.es?url=https://www.scopus.com',
    )

    expect(unwrapOpenAthens(value)).toBeUndefined()
  })
})
