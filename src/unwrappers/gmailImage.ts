import { createUnwrapper } from '../utils/factories.js'

const hostRegex = /^ci\d+\.googleusercontent\.com$/
const pathRegex = /^\/(?:proxy|meips)\/[^/]+$/i

// Gmail image proxy (ci<n>.googleusercontent.com/proxy/<id>#<source> and
// ci<n>.googleusercontent.com/meips/<id>#<source>). The proxy fetches the source its signed id
// encodes and Gmail writes that source after the `#`, which the proxy ignores.
// Opt-in: unwrapping swaps the resized or optimized copy for the original image.
export const unwrapGmailImage = createUnwrapper({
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
