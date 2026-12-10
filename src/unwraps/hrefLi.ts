import { createUnwrapper, readQueryTarget } from '../utils.js'

// href.li referrer stripper (href.li/?<target>), which Tumblr wraps outbound links in, both
// on its own and nested inside a t.umblr.com redirect. The target is the whole query string
// rather than a named parameter, written unencoded, so a raw one is taken verbatim.
export const unwrapHrefLi = createUnwrapper({
  hosts: 'href.li',
  unwrap: (url) => {
    if (url.pathname !== '/') {
      return
    }

    return readQueryTarget(url)
  },
})
