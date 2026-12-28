import { describe, expect, it } from 'bun:test'
import { unwrapForbesConsent } from './forbesConsent.js'

describe('unwrapForbesConsent', () => {
  it('should extract the target with its fragment', () => {
    const value = new URL(
      'https://www.forbes.com/consent/?toURL=https://www.forbes.com/sites/forbespr/2018/07/18/forbes-releases-2018-list-of-the-worlds-most-valuable-sports-teams/#79cedbd475ff',
    )
    const expected =
      'https://www.forbes.com/sites/forbespr/2018/07/18/forbes-releases-2018-list-of-the-worlds-most-valuable-sports-teams/#79cedbd475ff'

    expect(unwrapForbesConsent(value)).toBe(expected)
  })

  it('should extract the target of the ketch page', () => {
    const value = new URL(
      'https://www.forbes.com/consent/ketch/?toURL=https://www.forbes.com/councils/forbestechcouncil/2023/10/10/the-power-of-fine-tuning-in-generative-ai/',
    )
    const expected =
      'https://www.forbes.com/councils/forbestechcouncil/2023/10/10/the-power-of-fine-tuning-in-generative-ai/'

    expect(unwrapForbesConsent(value)).toBe(expected)
  })

  it('should return undefined for another page under consent', () => {
    const value = new URL(
      'https://www.forbes.com/consent/about/?toURL=https://www.forbes.com/councils/',
    )

    expect(unwrapForbesConsent(value)).toBeUndefined()
  })

  it('should return undefined for the consent page without a target', () => {
    const value = new URL('https://www.forbes.com/consent/')

    expect(unwrapForbesConsent(value)).toBeUndefined()
  })

  it('should return undefined for another host', () => {
    const value = new URL('https://www.example.com/consent/?toURL=https://www.forbes.com/councils/')

    expect(unwrapForbesConsent(value)).toBeUndefined()
  })
})
