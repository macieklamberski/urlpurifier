import { createQueryUnwrapper } from '../utils/factories.js'

// The add link follows the `*` unencoded, so its own query is the redirect's query.
const usRedirectPathRegex =
  /^\/my\/[^*]*\*https?:\/\/add\.my\.yahoo\.(?:com\/(?:rss|content)|co\.jp\/rss)$/i
const jpRedirectPathRegex =
  /^\/myyahoo\/[^*]*\*https?:\/\/add\.my\.yahoo\.(?:com\/(?:rss|content)|co\.jp\/rss)$/i

// Add to My Yahoo subscribe button (add.my.yahoo.com/rss?url=<feed>, add.my.yahoo.co.jp/rss?url=
// and add.my.yahoo.com/content?url=), also behind Yahoo's click redirect
// (us.rd.yahoo.com/my/.../*<add link>, rd.yahoo.co.jp/myyahoo/.../*<add link>).
// Opt-in: unwrapping returns the feed, not the reader's or app's page that adds or plays it.
export const unwrapAddToMyYahoo = createQueryUnwrapper({
  ignoreLinkFragment: true,
  shapes: [
    { hosts: 'us.rd.yahoo.com', path: usRedirectPathRegex, params: 'url' },
    { hosts: 'rd.yahoo.co.jp', path: jpRedirectPathRegex, params: 'url' },
    { hosts: ['add.my.yahoo.com', 'add.my.yahoo.co.jp'], path: '/rss', params: 'url' },
    { hosts: 'add.my.yahoo.com', path: '/content', params: 'url' },
  ],
})
