import { createPathUnwrapper } from '../utils/factories.js'

// `/my/` and `/myyahoo/` hold the Add to My Yahoo links, which `unwrapAddToMyYahoo` reads.
const prefixRegex = /^\/(?!my(?:yahoo)?\/)[^*]*\*{1,2}-?(?=https?(?::|%3A))/i

// Yahoo's portal hosts, such as it.yahoo.com, serve pages of their own, so each group is named.
const hostRegexes = [
  /^(?:www\.)?(?:[a-z0-9]+\.)?(?:l?rd|rds|wrs|ard)(?:\.(?:ss|sp1))?\.yahoo\.com$/,
  /^(?:[a-z0-9-]+\.)*search\.yahoo\.com$/,
  /^(?:www\.)?(?:(?:m\.www|br|clicks\.beap\.bc|red\.clientapps)\.)?yahoo\.com$/,
  /^(?:www\.)?(?:(?:s|ks|ps|o|a)?rd|(?:wrs\.)?search|brd\.dailynews)\.yahoo\.co\.jp$/,
]

// Yahoo's click redirect (rd.yahoo.com/<section>/.../*<target>, also on its country hosts and on
// the hosts of Yahoo's search, home page, ads, Messenger and Yahoo! JAPAN), with the target raw,
// its colon encoded as `*http%3A//`, after a dash as `*-http://`, or after two stars.
export const unwrapYahooClickRedirect = createPathUnwrapper({
  domains: ['yahoo.com', 'yahoo.co.jp'],
  match: hostRegexes,
  prefix: prefixRegex,
})
