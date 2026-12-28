import { createPathUnwrapper } from '../utils/factories.js'

// `/my/` and `/myyahoo/` hold the Add to My Yahoo links, which `unwrapAddToMyYahoo` reads.
const prefixRegex = /^\/(?!my(?:yahoo)?\/)[^*]*\*{1,2}-?(?=https?(?::|%3A))/i

// Yahoo's click redirect (rd.yahoo.com/<section>/.../*<target>, also on its country hosts and on
// the hosts of Yahoo's search, home page, ads, Messenger and Yahoo! JAPAN), with the target raw, its
// colon encoded as `*http%3A//`, after a dash as `*-http://`, or after two stars.
export const unwrapYahooClickRedirect = createPathUnwrapper({
  hosts: [
    'rd.yahoo.com',
    'us.rd.yahoo.com',
    'br.rd.yahoo.com',
    'fr.rd.yahoo.com',
    'in.rd.yahoo.com',
    'kr.rd.yahoo.com',
    'sg.rd.yahoo.com',
    'tw.rd.yahoo.com',
    'rds.yahoo.com',
    'us.lrd.yahoo.com',
    'ca.wrs.yahoo.com',
    'fr.wrs.yahoo.com',
    'it.wrs.yahoo.com',
    'tw.wrs.yahoo.com',
    'uk.wrs.yahoo.com',
    'search.yahoo.com',
    'es.search.yahoo.com',
    'images.search.yahoo.com',
    'news.search.yahoo.com',
    'it.yhs4.search.yahoo.com',
    'us.ard.yahoo.com',
    'global.ard.yahoo.com',
    'clicks.beap.bc.yahoo.com',
    'red.clientapps.yahoo.com',
    'www.yahoo.com',
    'm.www.yahoo.com',
    'br.yahoo.com',
    'rd.yahoo.co.jp',
    'srd.yahoo.co.jp',
    'ksrd.yahoo.co.jp',
    'ord.yahoo.co.jp',
    'ard.yahoo.co.jp',
    'search.yahoo.co.jp',
    'wrs.search.yahoo.co.jp',
    'brd.dailynews.yahoo.co.jp',
  ],
  prefix: prefixRegex,
})
