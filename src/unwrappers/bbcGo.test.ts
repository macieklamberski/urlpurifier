import { describe, expect, it } from 'bun:test'
import { unwrapUrl } from '../clean.js'
import { unwrapBbcGo } from './bbcGo.js'

const options = { unwrappers: [unwrapBbcGo] }

describe('unwrapBbcGo', () => {
  it('should resolve a page on the www host', () => {
    const value = 'http://www.bbc.co.uk/go/rss/int/news/-/news/health-11930979'
    const expected = 'http://www.bbc.co.uk/news/health-11930979'

    expect(unwrapUrl(value, options)).toBe(expected)
  })

  it('should resolve a page on the news host', () => {
    const value = 'http://news.bbc.co.uk/go/rss/-/1/hi/technology/4727919.stm'
    const expected = 'http://news.bbc.co.uk/1/hi/technology/4727919.stm'

    expect(unwrapUrl(value, options)).toBe(expected)
  })

  it('should keep the query of a page', () => {
    const value =
      'http://news.bbc.co.uk/go/rss/-/player/nol/newsid_6540000/newsid_6543500/6543531.stm?bw=bb&mp=rm'
    const expected =
      'http://news.bbc.co.uk/player/nol/newsid_6540000/newsid_6543500/6543531.stm?bw=bb&mp=rm'

    expect(unwrapUrl(value, options)).toBe(expected)
  })

  it('should extract a full url with its query', () => {
    const value =
      'http://www.bbc.co.uk/go/radio/podcasts/globalnews/ext/_auto/-/http://add.my.yahoo.com/rss?url=http://example.com/feed'
    const expected = 'http://add.my.yahoo.com/rss?url=http://example.com/feed'

    expect(unwrapUrl(value, options)).toBe(expected)
  })

  it('should extract a full url whose scheme lost a slash', () => {
    const value = 'http://www.bbc.co.uk/go/privacy/ext/_auto/-/http:/www.example.com/cookies'
    const expected = 'http://www.example.com/cookies'

    expect(unwrapUrl(value, options)).toBe(expected)
  })

  it('should end the source at the first dash segment', () => {
    const value = 'http://www.bbc.co.uk/go/homepage/-/http://www.example.com/articles/-/3153910'
    const expected = 'http://www.example.com/articles/-/3153910'

    expect(unwrapUrl(value, options)).toBe(expected)
  })

  it('should return undefined for a link without a target', () => {
    const value = 'http://news.bbc.co.uk/go/rss/-/'

    expect(unwrapUrl(value, options)).toBeUndefined()
  })

  it('should return undefined for a path without a dash segment', () => {
    const value = 'http://www.bbc.co.uk/go/homepage/news/health-11930979'

    expect(unwrapUrl(value, options)).toBeUndefined()
  })

  it('should return undefined for a dash segment outside /go/', () => {
    const value = 'http://www.bbc.co.uk/news/go/rss/-/health-11930979'

    expect(unwrapUrl(value, options)).toBeUndefined()
  })

  it('should return undefined for the shape on another host', () => {
    const value = 'http://www.example.com/go/rss/int/news/-/news/health-11930979'

    expect(unwrapUrl(value, options)).toBeUndefined()
  })

  it('should scan a long run of segments in linear time', () => {
    const value = `http://www.bbc.co.uk/go/${'a/'.repeat(200000)}`

    expect(unwrapUrl(value, options)).toBeUndefined()
  })
})
