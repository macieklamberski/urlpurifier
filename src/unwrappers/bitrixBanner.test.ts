import { describe, expect, it } from 'bun:test'
import { unwrapBitrixBanner } from './bitrixBanner.js'

describe('unwrapBitrixBanner', () => {
  it('should extract target from goto param', () => {
    const value = new URL(
      'http://www.example.ru/bitrix/rk.php?id=1&event1=banner&event2=click&event3=1+%2F+%5B1%5D+%5Bmain_bottom%5D&goto=http%3A%2F%2Fwww.example.ru%2Fairport-map%2F',
    )
    const expected = 'http://www.example.ru/airport-map/'

    expect(unwrapBitrixBanner(value)).toBe(expected)
  })

  it('should return undefined when goto param is missing', () => {
    const value = new URL('http://www.example.ru/bitrix/rk.php?id=1&event1=banner&event2=click')

    expect(unwrapBitrixBanner(value)).toBeUndefined()
  })

  it('should return undefined for the outbound link counter path', () => {
    const value = new URL(
      'https://www.example.ru/bitrix/redirect.php?goto=https://www.example.com/',
    )

    expect(unwrapBitrixBanner(value)).toBeUndefined()
  })

  it('should keep the link fragment on a target without one', () => {
    const value = new URL(
      'http://www.example.ua/bitrix/rk.php?goto=https://forum.example.at/member.php?action=profile&#038;uid=270302',
    )
    const expected = 'https://forum.example.at/member.php?action=profile#038;uid=270302'

    expect(unwrapBitrixBanner(value)).toBe(expected)
  })

  it("should keep the target's own fragment over the link's", () => {
    const value = new URL(
      'http://www.example.ru/bitrix/rk.php?id=1&event1=banner&event2=click&goto=http%3A%2F%2Fwww.example.ru%2Fairport-map%2F%23terminal#top',
    )
    const expected = 'http://www.example.ru/airport-map/#terminal'

    expect(unwrapBitrixBanner(value)).toBe(expected)
  })

  it('should match the path in any case', () => {
    const value = new URL(
      'http://www.example.ru/BITRIX/RK.PHP?id=1&event1=banner&event2=click&goto=http%3A%2F%2Fwww.example.ru%2Fairport-map%2F',
    )
    const expected = 'http://www.example.ru/airport-map/'

    expect(unwrapBitrixBanner(value)).toBe(expected)
  })

  it('should read the first of repeated goto params', () => {
    const value = new URL(
      'http://www.example.com/bitrix/rk.php?goto=http://www.example.ru/bitrix/redirect.php%3Fevent1=file&event2=download&event3=%D0%94%D0%BE%D0%B3%D0%BE%D0%B2%D0%BE%D1%80%20%E2%84%961.pdf&goto=http%3a%2f%2fwww.example.org%2Findex.php',
    )
    const expected = 'http://www.example.ru/bitrix/redirect.php?event1=file'

    expect(unwrapBitrixBanner(value)).toBe(expected)
  })
})
