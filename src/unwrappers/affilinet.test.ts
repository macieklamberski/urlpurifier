import { describe, expect, it } from 'bun:test'
import { unwrapAffilinet } from './affilinet.js'

describe('unwrapAffilinet', () => {
  it('should extract the target and leave the params a blog added to the link', () => {
    const value = new URL(
      'http://partners.webmasterplan.com/click.asp?ref=641328&site=9323&type=text&tnb=14&diurl=https%3A//www.example.com/baumhaken-1591.html&utm_source=rss&utm_medium=rss',
    )
    const expected = 'https://www.example.com/baumhaken-1591.html'

    expect(unwrapAffilinet(value)).toBe(expected)
  })

  it('should extract the target of the ASP.NET page', () => {
    const value = new URL(
      'http://partners.webmasterplan.com/click.aspx?ref=856882&site=16702&type=text&tnb=11&diurl=https%3A%2F%2Fwww.example.com%2FProdukt%2FVincent_lid_6257977.html',
    )
    const expected = 'https://www.example.com/Produkt/Vincent_lid_6257977.html'

    expect(unwrapAffilinet(value)).toBe(expected)
  })

  it('should extract the target on the French host', () => {
    const value = new URL(
      'http://clic.reussissonsensemble.fr/click.asp?ref=748742&site=15307&type=text&tnb=6&diurl=https%3A%2F%2Fwww.example.com%2Farbre-a-chat.html%3Futm_medium%3Dlien_texte',
    )
    const expected = 'https://www.example.com/arbre-a-chat.html?utm_medium=lien_texte'

    expect(unwrapAffilinet(value)).toBe(expected)
  })

  it('should return undefined for a banner click with no target', () => {
    const value = new URL(
      'http://partners.webmasterplan.com/click.asp?ref=641328&site=9323&type=b14&bnb=14',
    )

    expect(unwrapAffilinet(value)).toBeUndefined()
  })

  it('should return undefined for another page of the host', () => {
    const value = new URL(
      'http://partners.webmasterplan.com/view.asp?ref=641328&site=9323&diurl=https%3A//www.example.com/',
    )

    expect(unwrapAffilinet(value)).toBeUndefined()
  })
})
