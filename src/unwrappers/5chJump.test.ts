import { describe, expect, it } from 'bun:test'
import { unwrap5chJump } from './5chJump.js'

describe('unwrap5chJump', () => {
  it('should extract the target from the query', () => {
    const value = new URL(
      'http://jump.5ch.net/?http://www.example.com/articles/-/3153910?cx_position=23',
    )
    const expected = 'http://www.example.com/articles/-/3153910?cx_position=23'

    expect(unwrap5chJump(value)).toBe(expected)
  })

  it('should extract the target on jump.5ch.io', () => {
    const value = new URL('http://jump.5ch.io/?http://5ch.net')
    const expected = 'http://5ch.net'

    expect(unwrap5chJump(value)).toBe(expected)
  })

  it('should extract the target on jump.2ch.net', () => {
    const value = new URL('http://jump.2ch.net/?http://i.imgur.com/nykR3Og.png')
    const expected = 'http://i.imgur.com/nykR3Og.png'

    expect(unwrap5chJump(value)).toBe(expected)
  })

  it('should extract the target on jump5.ch', () => {
    const value = new URL(
      'http://jump5.ch/?https://news.yahoo.co.jp/articles/b6fb26ff9e85a3926189c36472e2cba8053b159a',
    )
    const expected = 'https://news.yahoo.co.jp/articles/b6fb26ff9e85a3926189c36472e2cba8053b159a'

    expect(unwrap5chJump(value)).toBe(expected)
  })

  it('should keep every param of a raw query target', () => {
    const value = new URL('https://jump.5ch.net/?https://www.example.com/watch?v=XCmzSSlZQ0w&t=10')
    const expected = 'https://www.example.com/watch?v=XCmzSSlZQ0w&t=10'

    expect(unwrap5chJump(value)).toBe(expected)
  })

  it('should restore the http scheme of a path target and keep its query', () => {
    const value = new URL(
      'http://ime.nu/translate.google.co.jp/translate?sl=en&tl=ja&u=http%3A%2F%2Fwww.example.com%2Fpage.html&act=url',
    )
    const expected =
      'http://translate.google.co.jp/translate?sl=en&tl=ja&u=http%3A%2F%2Fwww.example.com%2Fpage.html&act=url'

    expect(unwrap5chJump(value)).toBe(expected)
  })

  it('should keep the scheme of a path target that names one', () => {
    const value = new URL('http://ime.nu/https://www.example.com/page?a=1&b=2')
    const expected = 'https://www.example.com/page?a=1&b=2'

    expect(unwrap5chJump(value)).toBe(expected)
  })

  it('should return undefined for the home page of a query host', () => {
    const value = new URL('http://jump.5ch.net/')

    expect(unwrap5chJump(value)).toBeUndefined()
  })

  it('should return undefined for the home page of the path host', () => {
    const value = new URL('http://ime.nu/')

    expect(unwrap5chJump(value)).toBeUndefined()
  })

  it('should return undefined for a page of the path host itself', () => {
    const value = new URL('http://ime.nu/index.html')

    expect(unwrap5chJump(value)).toBeUndefined()
  })

  it('should return undefined for another path on a query host', () => {
    const value = new URL('http://jump.5ch.net/about?http://www.example.com/')

    expect(unwrap5chJump(value)).toBeUndefined()
  })

  it('should return undefined for the shape on another host', () => {
    const value = new URL('http://jump.example.org/?http://www.example.com/')

    expect(unwrap5chJump(value)).toBeUndefined()
  })
})
