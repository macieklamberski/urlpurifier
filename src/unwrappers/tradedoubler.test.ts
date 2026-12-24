import { describe, expect, it } from 'bun:test'
import { unwrapTradedoubler } from './tradedoubler.js'

describe('unwrapTradedoubler', () => {
  it('should extract target from url param', () => {
    const value = new URL(
      'https://clk.tradedoubler.com/click?p=12345&a=67890&url=https%3A%2F%2Fexample.com%2Fproduct',
    )
    const expected = 'https://example.com/product'

    expect(unwrapTradedoubler(value)).toBe(expected)
  })

  it('should extract the target from the _td_deeplink param on redir.tradedoubler.com', () => {
    const value = new URL(
      'http://redir.tradedoubler.com/projectr/?_td_spaceport_encode=-1&utm_source=tdb&utm_medium=afiliacja&tduid=71a60553e90240d6209f33ecf9dbd17f&_td_ifelse=2982386*td_string*2381265*td_true*utm_campaign=C-smartweek-2020*_td_*KEEP_NEWEST&_td_deeplink=https://example.com/oferta/yato-zestaw-kluczy-6986650156&f=0*td_false*&_td_deeplink=https://example.com/oferta/yato-zestaw-kluczy-6986650156&f=0',
    )
    const expected = 'https://example.com/oferta/yato-zestaw-kluczy-6986650156'

    expect(unwrapTradedoubler(value)).toBe(expected)
  })

  it('should extract the target from the _td_deeplink param on redirects.tradedoubler.com', () => {
    const value = new URL(
      'https://redirects.tradedoubler.com/projectr/?_td_spaceport_encode=0&utm_source=tradedoubler&utm_medium=affiliate&tduid=71a60553e90240d6209f33ecf9dbd17f&_td_deeplink=https%3A%2F%2Fexample.com%2Fproduct%3Fid%3D7',
    )
    const expected = 'https://example.com/product?id=7'

    expect(unwrapTradedoubler(value)).toBe(expected)
  })

  it('should return undefined for the _td_deeplink param under another path', () => {
    const value = new URL(
      'https://redirects.tradedoubler.com/projectr/extra?_td_deeplink=https%3A%2F%2Fexample.com%2F',
    )

    expect(unwrapTradedoubler(value)).toBeUndefined()
  })

  it('should return undefined for the redirect path under a prefix', () => {
    const value = new URL(
      'https://redirects.tradedoubler.com/x/projectr/?_td_deeplink=https%3A%2F%2Fexample.com%2F',
    )

    expect(unwrapTradedoubler(value)).toBeUndefined()
  })

  it('should return undefined when url param is missing', () => {
    const value = new URL('https://clk.tradedoubler.com/click?p=12345&a=67890')

    expect(unwrapTradedoubler(value)).toBeUndefined()
  })

  it('should return undefined for non-click paths', () => {
    const value = new URL('https://clk.tradedoubler.com/redirect?url=https%3A%2F%2Fexample.com')

    expect(unwrapTradedoubler(value)).toBeUndefined()
  })

  it('should return undefined for non-Tradedoubler hosts', () => {
    const value = new URL('https://example.com/click?url=https%3A%2F%2Fother.com')

    expect(unwrapTradedoubler(value)).toBeUndefined()
  })
})
