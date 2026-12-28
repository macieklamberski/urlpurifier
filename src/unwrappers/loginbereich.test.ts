import { describe, expect, it } from 'bun:test'
import { unwrapLoginbereich } from './loginbereich.js'

describe('unwrapLoginbereich', () => {
  it('should extract the target', () => {
    const value = new URL(
      'https://campaign.loginbereich.net/kopp,verlag_4.html?idPartner=62&idCampaignAd=0&subIdentifier=ESO&deeplink=https%3A%2F%2Fwww.example.com%2FEisen-Kapseln.htm%3Fpi%3D129638%26ci%3D000436',
    )
    const expected = 'https://www.example.com/Eisen-Kapseln.htm?pi=129638&ci=000436'

    expect(unwrapLoginbereich(value)).toBe(expected)
  })

  it('should return undefined without a target', () => {
    const value = new URL(
      'https://campaign.loginbereich.net/kopp,verlag_4.html?idPartner=62&idCampaignAd=7',
    )

    expect(unwrapLoginbereich(value)).toBeUndefined()
  })

  it('should return undefined for a page without a campaign number', () => {
    const value = new URL(
      'https://campaign.loginbereich.net/login.html?deeplink=https%3A%2F%2Fwww.example.com%2F',
    )

    expect(unwrapLoginbereich(value)).toBeUndefined()
  })

  it('should return undefined for a deeper path', () => {
    const value = new URL(
      'https://campaign.loginbereich.net/admin/kopp,verlag_4.html?deeplink=https%3A%2F%2Fwww.example.com%2F',
    )

    expect(unwrapLoginbereich(value)).toBeUndefined()
  })
})
