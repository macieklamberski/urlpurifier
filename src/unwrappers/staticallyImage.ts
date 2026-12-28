import { createUnwrapper } from '../utils/factories.js'

const sourcePathRegex =
  /^\/img\/(?<host>[^/]+)\/(?:[a-z]+=\w+(?:(?:,|%2c)[a-z]+=\w+)*\/)?(?<path>.+)$/i

// Statically image CDN (cdn.statically.io/img/<host>/<options>/<path>), which drops the source's
// scheme and takes its options in the path, as `f=auto,q=72`, or in the query.
// Opt-in: unwrapping swaps the resized or optimized copy for the original image.
export const unwrapStaticallyImage = createUnwrapper({
  hosts: 'cdn.statically.io',
  ignoreLinkFragment: true,
  unwrap: (url) => {
    const groups = sourcePathRegex.exec(url.pathname)?.groups

    if (!groups) {
      return
    }

    return `${groups.host}/${groups.path}`
  },
})
