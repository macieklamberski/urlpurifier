import type { UrlUnwrapper } from '../types.js'
import { createUnwrapper } from '../utils.js'

const hostRegex = /^ci\d+\.googleusercontent\.com$/
const pathRegex = /^\/(?:proxy|meips)\/[^/]+$/i

// Gmail image proxy (ci<n>.googleusercontent.com/proxy/<id>#<source> and
// ci<n>.googleusercontent.com/meips/<id>#<source>). The proxy fetches the source its signed id
// encodes and Gmail writes that source after the `#`, which the proxy ignores. Not included in
// defaultUnwrappers: unwrapping swaps the proxied copy for the original image.
export const unwrapGmailImage: UrlUnwrapper = createUnwrapper({
  subdomains: 'googleusercontent.com',
  match: hostRegex,
  ignoreLinkFragment: true,
  unwrap: (url) => {
    if (!pathRegex.test(url.pathname)) {
      return
    }

    const source = url.hash.slice(1)

    if (!source) {
      return
    }

    return source
  },
})
