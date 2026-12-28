import { describe, expect, it } from 'bun:test'
import { purifyUrl } from '../clean.js'
import { unwrapDpgConsent } from './dpgConsent.js'

describe('unwrapDpgConsent', () => {
  it('should join the site of the callback and the path', () => {
    const value = new URL(
      'https://myprivacy.dpgmedia.nl/consent?siteKey=V9f6VUvlHxq9wKIN&callbackUrl=https%3A%2F%2Fwww.ad.nl%2Fprivacy-gate%2Faccept-tcf2%3FredirectUri%3D%252Fbuitenland%252Fnederlandse-vrijwilliger-riskeert-gevangenisstraf~a96ae74d%252F',
    )
    const expected =
      'https://www.ad.nl/buitenland/nederlandse-vrijwilliger-riskeert-gevangenisstraf~a96ae74d/'

    expect(unwrapDpgConsent(value)).toBe(expected)
  })

  it('should join them on the Belgian page', () => {
    const value = new URL(
      'https://myprivacy.dpgmedia.be/consent?siteKey=Uqxf9TXhjmaG4pbQ&callbackUrl=https%3A%2F%2Fwww.hln.be%2Fprivacy-gate%2Faccept-tcf2%3FredirectUri%3D%252Fsport%252F&isLoggedIn=false',
    )
    const expected = 'https://www.hln.be/sport/'

    expect(unwrapDpgConsent(value)).toBe(expected)
  })

  it('should keep the query of the path', () => {
    const value = new URL(
      'https://myprivacy.dpgmedia.nl/consent?siteKey=mytddq66bqbm2tlt&callbackUrl=https%3A%2F%2Fwww.flair.nl%2Fprivacygate-confirm%3FredirectUri%3D%252Frss.php%252Flist_activetopics%253Fpage%253D2%2526sort%253Dnew&isLoggedIn=false',
    )
    const expected = 'https://www.flair.nl/rss.php/list_activetopics?page=2&sort=new'

    expect(unwrapDpgConsent(value)).toBe(expected)
  })

  it('should return undefined for a callback with no path to return to', () => {
    const value = new URL(
      'https://myprivacy.dpgmedia.nl/consent?siteKey=V9f6VUvlHxq9wKIN&callbackUrl=https%3A%2F%2Fwww.ad.nl%2Fprivacy-gate%2Faccept-tcf2',
    )

    expect(unwrapDpgConsent(value)).toBeUndefined()
  })

  it('should return undefined for a path that names another host', () => {
    const value = new URL(
      'https://myprivacy.dpgmedia.nl/consent?callbackUrl=https%3A%2F%2Fwww.ad.nl%2Fprivacy-gate%2Faccept-tcf2%3FredirectUri%3D%252F%252Fexample.com%252Fpost',
    )

    expect(unwrapDpgConsent(value)).toBeUndefined()
  })

  it('should return undefined for a page with no callback', () => {
    const value = new URL('https://myprivacy.dpgmedia.nl/consent?siteKey=V9f6VUvlHxq9wKIN')

    expect(unwrapDpgConsent(value)).toBeUndefined()
  })

  it('should return undefined for another page of the host', () => {
    const value = new URL(
      'https://myprivacy.dpgmedia.nl/settings?callbackUrl=https%3A%2F%2Fwww.ad.nl%2Fprivacy-gate%2Faccept-tcf2%3FredirectUri%3D%252Fsport%252F',
    )

    expect(unwrapDpgConsent(value)).toBeUndefined()
  })

  it('should be unwrapped with the defaults', () => {
    const value =
      'https://myprivacy.dpgmedia.nl/consent?siteKey=w38GrtRHtDg4T8xq&callbackUrl=https%3a%2f%2fwww.trouw.nl%2fprivacy-wall%2faccept%3fredirectUri%3d%252fbinnenland%252funiversiteit-weert-vaker-promovendus-met-beurs-uit-china%257eb8002726%252f'
    const expected =
      'https://www.trouw.nl/binnenland/universiteit-weert-vaker-promovendus-met-beurs-uit-china~b8002726/'

    expect(purifyUrl(value)).toBe(expected)
  })
})
