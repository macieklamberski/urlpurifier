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
  [
    'http://us.lrd.yahoo.com/_ylc=X3oDMTI1MGk2cWN1/SIG=12i0i5p12/**http%3A//pipes.yahoo.com/pipes/pipe.info%3F_id=380331f2344e927968ea167f5f0785cb',
    'http://pipes.yahoo.com/pipes/pipe.info?_id=380331f2344e927968ea167f5f0785cb',
  ],
  [
    'http://rd.yahoo.com/customize/yessentials_cq/favorites/*http://briefcase.yahoo.com/',
    'http://briefcase.yahoo.com/',
  ],
  [
    'http://in.rd.yahoo.com/tagline_dbid_14/*http://in.promos.yahoo.com/address',
    'http://in.promos.yahoo.com/address',
  ],
  [
    'http://sg.rd.yahoo.com/sea/movies/cs/14994/*http://sg.movies.yahoo.com/Angels+And+Demons/movie/14994/',
    'http://sg.movies.yahoo.com/Angels+And+Demons/movie/14994/',
  ],
  [
    'http://br.rd.yahoo.com/mail/taglines/mail/*http://br.maisbuscados.yahoo.com/',
    'http://br.maisbuscados.yahoo.com/',
  ],
  [
    'http://kr.rd.yahoo.com/search/searchify/news/livewords/*http://kr.search.yahoo.com/search?p=news',
    'http://kr.search.yahoo.com/search?p=news',
  ],
  [
    'http://srd.yahoo.co.jp/BLOG/P=SER/O=TITLE/R=4/SIG=11poupc9j/*-http%3A//www.example.com/200708/article_76.html',
    'http://www.example.com/200708/article_76.html',
  ],
  [
    'http://ksrd.yahoo.co.jp/PAGE=DT_SOLVED/LOC=ANSLIST/R=8/O=ID/*-http://www.example.com/my/profile',
    'http://www.example.com/my/profile',
  ],
  [
    'http://ord.yahoo.co.jp/o/image/_ylt=A2RA1Ij4N4JWgjYAOxCU3uV7/SIG=13cs4vv90/EXP=1451460984/**http%3a//www.example.com/uploads/2013/09/cat.jpg',
    'http://www.example.com/uploads/2013/09/cat.jpg',
  ],
  [
    'http://ard.yahoo.co.jp/SIG=159k05dsp/D=jp_hdln_dm/Y=jp/EXP=1386802793/R=0/*http://www.example.com/link/?yahoo_nns_omg131209b',
    'http://www.example.com/link/?yahoo_nns_omg131209b',
  ],
  [
    'http://us.ard.yahoo.com/SIG=12hj63ltj/D=groups/Y=YAHOO/EXP=1157685444/R=0/SIG=10sq6u3c2/*http://tv.yahoo.com/picks/',
    'http://tv.yahoo.com/picks/',
  ],
  [
    'http://global.ard.yahoo.com/SIG=15qdm17c5/D=sports/Y=YAHOO/EXP=1338835679/*http://info.yahoo.com/relevantads/',
    'http://info.yahoo.com/relevantads/',
  ],
  [
    'http://red.clientapps.yahoo.com/customize/favorites/msgr8/*http://alerts.yahoo.com/',
    'http://alerts.yahoo.com/',
  ],
  [
    'http://tw.wrs.yahoo.com/_ylt=A3TWBZNmSBlM1DIBlrSS1gt./SIG=14nt512l2/EXP=1276811750/**http%3a//tw.emarketing.yahoo.com/ysm/contactus/index.html%3fo=TW0145%26cmp=TW0145',
    'http://tw.emarketing.yahoo.com/ysm/contactus/index.html?o=TW0145&cmp=TW0145',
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
})
