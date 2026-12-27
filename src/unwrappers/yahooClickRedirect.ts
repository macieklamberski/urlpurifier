import { createPathUnwrapper } from '../utils/factories.js'

// `/my/` and `/myyahoo/` lead to Add to My Yahoo, which `unwrapAddToMyYahoo` reads.
const prefixRegex = /^\/(?!my(?:yahoo)?\/)[^*]*\*-?(?=https?(?::|%3A))/i

// Yahoo's click redirect (us.rd.yahoo.com/<section>/.../*<target>, also on its ca, fr and tw hosts
// and on rd.yahoo.co.jp), with the target raw, its colon encoded as `*http%3A//`, or after a dash
// as `*-http://`. The hosts no longer resolve.
export const unwrapYahooClickRedirect = createPathUnwrapper({
  hosts: [
    'rd.yahoo.co.jp',
    'us.rd.yahoo.com',
    'ca.rd.yahoo.com',
    'fr.rd.yahoo.com',
    'tw.rd.yahoo.com',
  ],
  prefix: prefixRegex,
})
