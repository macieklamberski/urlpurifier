import { describe, expect, it } from 'bun:test'
import { unwrapYandexDocviewer } from './yandexDocviewer.js'

describe('unwrapYandexDocviewer', () => {
  it('should extract the target from the url param', () => {
    const value = new URL(
      'https://docviewer.yandex.ru/r.xml?sk=y0123456789abcdef0123456789abcdef&url=http%3A%2F%2Fwww.gosuslugi.ru',
    )
    const expected = 'http://www.gosuslugi.ru'

    expect(unwrapYandexDocviewer(value)).toBe(expected)
  })

  it('should keep the query of the target', () => {
    const value = new URL(
      'https://docviewer.yandex.ru/r.xml?sk=0123456789abcdef0123456789abcdef&url=http%3A%2F%2Fwww.example.com%2Freg%2F%3Fref%3Dsummer',
    )
    const expected = 'http://www.example.com/reg/?ref=summer'

    expect(unwrapYandexDocviewer(value)).toBe(expected)
  })

  it('should extract the target on docviewer.yandex.com', () => {
    const value = new URL(
      'https://docviewer.yandex.com/r.xml?sk=y0123456789abcdef0123456789abcdef&url=https%3A%2F%2Fwww.youtube.com%2Fwatch%3Fv%3DVxW9YAqo610',
    )
    const expected = 'https://www.youtube.com/watch?v=VxW9YAqo610'

    expect(unwrapYandexDocviewer(value)).toBe(expected)
  })

  it('should return undefined when the url param is missing', () => {
    const value = new URL('https://docviewer.yandex.ru/r.xml?sk=0123456789abcdef0123456789abcdef')

    expect(unwrapYandexDocviewer(value)).toBeUndefined()
  })

  it('should return undefined for a document in the viewer', () => {
    const value = new URL(
      'https://docviewer.yandex.ru/?url=http%3A%2F%2Fwww.example.com%2Fdecisions%2F66-11.DOC&name=66-11.DOC&lang=ru',
    )

    expect(unwrapYandexDocviewer(value)).toBeUndefined()
  })

  it('should return undefined for the redirect path on another host', () => {
    const value = new URL('https://example.com/r.xml?url=http%3A%2F%2Fwww.example.org%2F')

    expect(unwrapYandexDocviewer(value)).toBeUndefined()
  })
})
