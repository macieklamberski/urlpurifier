import { createQueryUnwrapper } from '../utils/factories.js'

// Yahoo Bookmarks, MyWeb and Buzz share buttons
// (bookmarks.yahoo.com/myresults/bookmarklet?u=<target>, also on myweb2.search.yahoo.com and
// myweb.yahoo.com, bookmarks.yahoo.com/toolbar/savebm?u=, buzz.yahoo.com/buzz?targetUrl= or guid=
// when targetUrl= is empty, also on fr. and uk.buzz.yahoo.com, and buzz.yahoo.com/submit?submitUrl=
// or u= when submitUrl= holds the title), never the t=, d=, headline= or submitHeadline= text.
// Opt-in: unwrapping returns the shared page, not the form that shares it.
export const unwrapYahooBookmarks = createQueryUnwrapper({
  ignoreLinkFragment: true,
  shapes: [
    {
      hosts: ['bookmarks.yahoo.com', 'myweb2.search.yahoo.com', 'myweb.yahoo.com'],
      path: '/myresults/bookmarklet',
      params: 'u',
    },
    { hosts: 'bookmarks.yahoo.com', path: '/toolbar/savebm', params: 'u' },
    {
      hosts: ['buzz.yahoo.com', 'fr.buzz.yahoo.com', 'uk.buzz.yahoo.com'],
      path: '/buzz',
      params: ['targetUrl', 'guid'],
    },
    // Some share links put the title in submitUrl= and the page in u=.
    { hosts: 'buzz.yahoo.com', path: /^\/submit\/?$/i, params: ['submitUrl', 'u'] },
  ],
})
