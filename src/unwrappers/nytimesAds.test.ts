import { describe, expect, it } from 'bun:test'
import { unwrapNytimesAds } from './nytimesAds.js'

describe('unwrapNytimesAds', () => {
  it('should extract the target', () => {
    const value = new URL(
      'http://www.nytimes.com/adx/bin/adx_click.html?type=goto&opzn&page=www.nytimes.com/printer-friendly&pos=Position1&sn2=336c557e/4f3dd5d2&sn1=82ba4650/a6268759&camp=FSL2012_ArticleTools_120x60_1787509c_nyt5&ad=Sessions_120x60_Jun29_noText&goto=http%3A%2F%2Fwww%2Eexample%2Ecom%2Fthesessions',
    )
    const expected = 'http://www.example.com/thesessions'

    expect(unwrapNytimesAds(value)).toBe(expected)
  })

  it('should return undefined for a link without a target', () => {
    const value = new URL(
      'http://www.nytimes.com/adx/bin/adx_click.html?type=goto&page=www.nytimes.com/yr/mo/day',
    )

    expect(unwrapNytimesAds(value)).toBeUndefined()
  })

  it('should return undefined for another path on the host', () => {
    const value = new URL(
      'http://www.nytimes.com/2012/10/19/movies/index.html?goto=http%3A%2F%2Fwww.example.com%2F',
    )

    expect(unwrapNytimesAds(value)).toBeUndefined()
  })

  it('should return undefined for the shape on another host', () => {
    const value = new URL(
      'http://www.example.org/adx/bin/adx_click.html?type=goto&goto=http%3A%2F%2Fwww.example.com%2F',
    )

    expect(unwrapNytimesAds(value)).toBeUndefined()
  })
})
