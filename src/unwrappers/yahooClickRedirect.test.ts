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
    'http://fr.rd.yahoo.com/partners/pcinpact/SIG=12i4agdai/*http://www.example.com/link.php?url=http%3A%2F%2Fwww.example.org%2Fsong.html',
    'http://www.example.com/link.php?url=http%3A%2F%2Fwww.example.org%2Fsong.html',
  ],
  [
    'http://us.lrd.yahoo.com/_ylc=X3oDMTI1MGk2cWN1/SIG=12i0i5p12/**http%3A//pipes.yahoo.com/pipes/pipe.info%3F_id=380331f2344e927968ea167f5f0785cb',
    'http://pipes.yahoo.com/pipes/pipe.info?_id=380331f2344e927968ea167f5f0785cb',
  ],
  [
    'http://srd.yahoo.co.jp/BLOG/P=SER/O=TITLE/R=4/SIG=11poupc9j/*-http%3A//www.example.com/200708/article_76.html',
    'http://www.example.com/200708/article_76.html',
  ],
  [
    'http://ord.yahoo.co.jp/o/image/_ylt=A2RA1Ij4N4JWgjYAOxCU3uV7/SIG=13cs4vv90/EXP=1451460984/**http%3a//www.example.com/uploads/2013/09/cat.jpg',
    'http://www.example.com/uploads/2013/09/cat.jpg',
  ],
]

const redirectHosts: Array<string> = [
  'yahoo.com',
  'www.yahoo.com',
  'm.www.yahoo.com',
  'br.yahoo.com',
  'www.us.rd.yahoo.com',
  'rd.ss.yahoo.com',
  'p2.ard.sp1.yahoo.com',
  'rds.yahoo.com',
  'uk.wrs.yahoo.com',
  'clicks.beap.bc.yahoo.com',
  'red.clientapps.yahoo.com',
  'www.rd.yahoo.co.jp',
  'psrd.yahoo.co.jp',
  'wrs.search.yahoo.co.jp',
  'brd.dailynews.yahoo.co.jp',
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

  it('should extract a target with an https scheme', () => {
    const value = new URL(
      'http://rd.yahoo.co.jp/media/news/rd_tool/SIG=1231p14cj/*https%3A//www.example.com/modules/article.php?storyid=238481',
    )
    const expected = 'https://www.example.com/modules/article.php?storyid=238481'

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

  it('should extract target on an unlisted country redirect host', () => {
    const value = new URL('http://de.rd.yahoo.com/SIG=11j7e02qi/*http%3A//www.example.com/news')
    const expected = 'http://www.example.com/news'

    expect(unwrapYahooClickRedirect(value)).toBe(expected)
  })

  it('should extract target on an unlisted search host', () => {
    const value = new URL('http://de.search.yahoo.com/SIG=11j7e02qi/*http%3A//www.example.com/news')
    const expected = 'http://www.example.com/news'

    expect(unwrapYahooClickRedirect(value)).toBe(expected)
  })

  it('should extract target on the redirect host of search', () => {
    const value = new URL('http://r.search.yahoo.com/SIG=11j7e02qi/*http%3A//www.example.com/news')
    const expected = 'http://www.example.com/news'

    expect(unwrapYahooClickRedirect(value)).toBe(expected)
  })

  it('should return undefined on a portal host', () => {
    const value = new URL('http://it.yahoo.com/SIG=11j7e02qi/*http%3A//www.example.com/news')

    expect(unwrapYahooClickRedirect(value)).toBeUndefined()
  })

  it.each(redirectHosts)('should extract target on %s', (host) => {
    const value = new URL(`http://${host}/SIG=11j7e02qi/*http%3A//www.example.com/news`)
    const expected = 'http://www.example.com/news'

    expect(unwrapYahooClickRedirect(value)).toBe(expected)
  })

  it('should return undefined on a host that only ends in rd', () => {
    const value = new URL('http://card.yahoo.co.jp/SIG=11j7e02qi/*http%3A//www.example.com/news')

    expect(unwrapYahooClickRedirect(value)).toBeUndefined()
  })
})
