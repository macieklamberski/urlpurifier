import { describe, expect, it } from 'bun:test'
import { unwrapYandexCache } from './yandexCache.js'

describe('unwrapYandexCache', () => {
  it('should extract the target', () => {
    const value = new URL(
      'http://hghltd.yandex.net/yandbtm?fmode=inject&url=http%3A%2F%2Fwww.example.com%2Fbook%2F769&tld=ru&lang=en&la=1445660288&tm=1449564756&text=city%20hauls&l10n=ru&mime=html&keyno=0',
    )
    const expected = 'http://www.example.com/book/769'

    expect(unwrapYandexCache(value)).toBe(expected)
  })

  it('should extract a raw target on hghltd.yandex.ru', () => {
    const value = new URL(
      'http://hghltd.yandex.ru/yandbtm?url=http://www.example.com/pipermail/2003-May/001877.html&text=alz&dsn=5&q=1373735797&d=585238',
    )
    const expected = 'http://www.example.com/pipermail/2003-May/001877.html'

    expect(unwrapYandexCache(value)).toBe(expected)
  })

  it('should return undefined for a link without a target', () => {
    const value = new URL('http://hghltd.yandex.net/yandbtm?fmode=inject&tld=ru&lang=en')

    expect(unwrapYandexCache(value)).toBeUndefined()
  })

  it('should return undefined for another path on the host', () => {
    const value = new URL('http://hghltd.yandex.net/about?url=http%3A%2F%2Fwww.example.com%2F')

    expect(unwrapYandexCache(value)).toBeUndefined()
  })

  it('should return undefined for the shape on another host', () => {
    const value = new URL('http://www.example.org/yandbtm?url=http%3A%2F%2Fwww.example.com%2F')

    expect(unwrapYandexCache(value)).toBeUndefined()
  })
})
