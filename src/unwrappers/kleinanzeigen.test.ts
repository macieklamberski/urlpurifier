import { describe, expect, it } from 'bun:test'
import { unwrapKleinanzeigen } from './kleinanzeigen.js'

describe('unwrapKleinanzeigen', () => {
  it('should extract the target', () => {
    const value = new URL(
      'https://www.kleinanzeigen.de/externer-link-weiterleitung.html?to=https%3A%2F%2Fwww.example.com%2Fpage',
    )
    const expected = 'https://www.example.com/page'

    expect(unwrapKleinanzeigen(value)).toBe(expected)
  })

  it('should extract a raw target under the older name', () => {
    const value = new URL(
      'https://www.ebay-kleinanzeigen.de/externer-link-weiterleitung.html?to=https://www.example.com/order-my.html',
    )
    const expected = 'https://www.example.com/order-my.html'

    expect(unwrapKleinanzeigen(value)).toBe(expected)
  })

  it('should return undefined for a link without a target', () => {
    const value = new URL('https://www.kleinanzeigen.de/externer-link-weiterleitung.html')

    expect(unwrapKleinanzeigen(value)).toBeUndefined()
  })

  it('should return undefined for another path on the host', () => {
    const value = new URL(
      'https://www.kleinanzeigen.de/m-einloggen.html?to=http%3A%2F%2Fwww.example.com%2F',
    )

    expect(unwrapKleinanzeigen(value)).toBeUndefined()
  })

  it('should return undefined for the shape on another host', () => {
    const value = new URL(
      'https://www.example.org/externer-link-weiterleitung.html?to=http%3A%2F%2Fwww.example.com%2F',
    )

    expect(unwrapKleinanzeigen(value)).toBeUndefined()
  })
})
