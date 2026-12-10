import { describe, expect, it } from 'bun:test'
import { unwrapSoSearch } from './soSearch.js'

describe('unwrapSoSearch', () => {
  it('should extract the target from a search result click', () => {
    const value = new URL(
      'http://www.so.com/link?url=http%3A%2F%2Fwww.example.com%2Fsoft%2F21819.html&q=.net3.5&ts=1459922816&t=9d02f0e73cb42b65979c22b63b8540a&src=haosou',
    )
    const expected = 'http://www.example.com/soft/21819.html'

    expect(unwrapSoSearch(value)).toBe(expected)
  })

  it('should decode the target once and keep its own escapes', () => {
    const value = new URL(
      'http://www.so.com/link?url=http%3A%2F%2Fdict.example.com%2Fsearch%3Fq%3Dsystem%2520breakdown%26keyfrom%3Dhao360&q=%E7%B3%BB%E7%BB%9F%E5%B4%A9%E6%BA%83+%E8%8B%B1%E6%96%87&ts=1498963790&t=aba3dfbdba3efce5003006a3b9e243f',
    )
    const expected = 'http://dict.example.com/search?q=system%20breakdown&keyfrom=hao360'

    expect(unwrapSoSearch(value)).toBe(expected)
  })

  it('should extract an unencoded target', () => {
    const value = new URL('http://www.so.com/link?url=https://example.com')
    const expected = 'https://example.com'

    expect(unwrapSoSearch(value)).toBe(expected)
  })

  it('should return undefined for a click without url', () => {
    const value = new URL(
      'https://www.so.com/link?q=.net3.5&ts=1459922816&t=9d02f0e73cb42b65979c22b63b8540a',
    )

    expect(unwrapSoSearch(value)).toBeUndefined()
  })

  it('should return undefined for a search results page', () => {
    const value = new URL('https://www.so.com/s?q=example')

    expect(unwrapSoSearch(value)).toBeUndefined()
  })

  it('should return undefined for another path with url', () => {
    const value = new URL('https://www.so.com/links?url=http%3A%2F%2Fwww.example.org%2F')

    expect(unwrapSoSearch(value)).toBeUndefined()
  })

  it('should return undefined for a mobile search query', () => {
    const value = new URL('https://m.so.com/index.php?q=https://example.com/')

    expect(unwrapSoSearch(value)).toBeUndefined()
  })

  it('should return undefined for other hosts', () => {
    const value = new URL('http://example.com/link?url=http%3A%2F%2Fwww.example.org%2F')

    expect(unwrapSoSearch(value)).toBeUndefined()
  })
})
