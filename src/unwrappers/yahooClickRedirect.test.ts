import { describe, expect, it } from 'bun:test'
import { purifyUrl } from '../clean.js'
import { unwrapYahooClickRedirect } from './yahooClickRedirect.js'

const claimedLinks: Array<[string, string]> = [
  [
    'http://rd.yahoo.co.jp/media/news/rd_tool/san/articles/soci/SIG=11tqjgcrc/*http%3A//www.example.com/news/newsarticle/event/crime/394092/',
    'http://www.example.com/news/newsarticle/event/crime/394092/',
  ],
  [
    'http://us.rd.yahoo.com/dailynews/ynews/ts_ynews/storytext/ynews_ts2677/36580544/SIG=11j7e02qi/*http://www.example.com/statuses/16379729990',
    'http://www.example.com/statuses/16379729990',
  ],
  [
    'http://ca.rd.yahoo.com/dailynews/rss/topstories/*http://ca.news.yahoo.com/s/reuters/080801/n_top_news/news_afghan',
    'http://ca.news.yahoo.com/s/reuters/080801/n_top_news/news_afghan',
  ],
  [
    'http://fr.rd.yahoo.com/partners/pcinpact/SIG=12i4agdai/*http://www.example.com/link.php?url=http%3A%2F%2Fwww.example.org%2Fsong.html',
    'http://www.example.com/link.php?url=http%3A%2F%2Fwww.example.org%2Fsong.html',
  ],
  [
    'http://tw.rd.yahoo.com/referurl/wretch/shareout/blog/facebook/SIG=1aah5742b/*http%3A//www.facebook.com/sharer.php?u=http%3A%2F%2Fwww.example.com%2Fblog%2F11000822',
    'http://www.facebook.com/sharer.php?u=http%3A%2F%2Fwww.example.com%2Fblog%2F11000822',
  ],
]

const subscribeLinks: Array<string> = [
  'http://us.rd.yahoo.com/my/atm/News/*http://add.my.yahoo.com/rss?url=http://example.com/rss',
  'http://rd.yahoo.co.jp/myyahoo/rss/addtomy/users/*http://add.my.yahoo.co.jp/rss?url=http%3A//example.com/index.rdf',
]

describe('unwrapYahooClickRedirect', () => {
  it.each(claimedLinks)('should extract target from %s', (link, expected) => {
    const value = new URL(link)

    expect(unwrapYahooClickRedirect(value)).toBe(expected)
  })

  it('should keep the query of a target with an encoded colon', () => {
    const value = new URL(
      'http://rd.yahoo.co.jp/media/news/rd_tool/agara/articles/l30/SIG=1231p14cj/*http%3A//www.example.com/modules/colum/article.php?storyid=238481',
    )
    const expected = 'http://www.example.com/modules/colum/article.php?storyid=238481'

    expect(unwrapYahooClickRedirect(value)).toBe(expected)
  })

  it('should extract target after a dash', () => {
    const value = new URL('http://us.rd.yahoo.com/404/*-http://search.yahoo.com/search?p=weather')
    const expected = 'http://search.yahoo.com/search?p=weather'

    expect(unwrapYahooClickRedirect(value)).toBe(expected)
  })

  it('should unwrap a redirect behind another redirect', () => {
    const value =
      'http://us.rd.yahoo.com/evt=44092/*http://us.rd.yahoo.com/404/*http://smallbusiness.yahoo.com/webhosting/sitebuilding.php'
    const expected = 'http://smallbusiness.yahoo.com/webhosting/sitebuilding.php'

    expect(purifyUrl(value, { unwrappers: [unwrapYahooClickRedirect] })).toBe(expected)
  })

  it.each(subscribeLinks)('should return undefined for subscribe link %s', (link) => {
    const value = new URL(link)

    expect(unwrapYahooClickRedirect(value)).toBeUndefined()
  })

  it('should extract target from a section that only starts with my', () => {
    const value = new URL('http://us.rd.yahoo.com/mymail/*http://www.example.com/')
    const expected = 'http://www.example.com/'

    expect(unwrapYahooClickRedirect(value)).toBe(expected)
  })

  it('should return undefined for a path without a target', () => {
    const value = new URL('http://us.rd.yahoo.com/finance/profile/map/')

    expect(unwrapYahooClickRedirect(value)).toBeUndefined()
  })

  it('should return undefined for a target without a scheme', () => {
    const value = new URL('http://us.rd.yahoo.com/finance/profile/map/*maps.yahoo.com/maps_result')

    expect(unwrapYahooClickRedirect(value)).toBeUndefined()
  })

  it('should return undefined for the same shape on another host', () => {
    const value = new URL('http://rd.example.com/finance/profile/map/*http://maps.yahoo.com/')

    expect(unwrapYahooClickRedirect(value)).toBeUndefined()
  })
})
