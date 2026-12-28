import { describe, expect, it } from 'bun:test'
import { unwrapGoogleAffiliateNetwork } from './googleAffiliateNetwork.js'

describe('unwrapGoogleAffiliateNetwork', () => {
  it('should extract the target from the adurl param', () => {
    const value = new URL(
      'http://gan.doubleclick.net/gan_click?lid=41000613802463918&pid=60116&adurl=http%3A%2F%2Fwww.example.com%2Fproduct%2F60116%2FSony-DSC-HX200V-B.html&usg=AFHzDLvDVZIayljWVl3v3g31pUmdkPrT_g&pubid=100001',
    )
    const expected = 'http://www.example.com/product/60116/Sony-DSC-HX200V-B.html'

    expect(unwrapGoogleAffiliateNetwork(value)).toBe(expected)
  })

  it('should keep an escape inside the target', () => {
    const value = new URL(
      'http://gan.doubleclick.net/gan_click?lid=41000000025255752&pid=5128038&adurl=http%3A%2F%2Fwww.example.com%2FShopping%2Fproductdetails.aspx%3Fcatalog%255Fname%3Dweb%26pg%3D5128038&pubid=100001',
    )
    const expected =
      'http://www.example.com/Shopping/productdetails.aspx?catalog%5Fname=web&pg=5128038'

    expect(unwrapGoogleAffiliateNetwork(value)).toBe(expected)
  })

  it('should return undefined when the adurl param is missing', () => {
    const value = new URL('http://gan.doubleclick.net/gan_click?lid=41000613802463918&pubid=100001')

    expect(unwrapGoogleAffiliateNetwork(value)).toBeUndefined()
  })

  it('should return undefined for another path on the host', () => {
    const value = new URL(
      'http://gan.doubleclick.net/gan_impression?lid=41000613802463918&adurl=http%3A%2F%2Fwww.example.com%2F',
    )

    expect(unwrapGoogleAffiliateNetwork(value)).toBeUndefined()
  })

  it('should return undefined for the shape on another host', () => {
    const value = new URL(
      'http://example.org/gan_click?lid=41000613802463918&adurl=http%3A%2F%2Fwww.example.com%2F',
    )

    expect(unwrapGoogleAffiliateNetwork(value)).toBeUndefined()
  })
})
