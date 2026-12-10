import { resolvePathTarget } from '../pathTarget.js'
import { createUnwrapper, encodedSchemePattern, readPathSource } from '../utils.js'

const sourcePathRegex = new RegExp(`^/.*?/api/res/.*?(?<source>${encodedSchemePattern}.+)$`, 'i')

// Yahoo image API (s.yimg.com/<namespace>/api/res/<version>/<options>/<source>).
// Opt-in: unwrapping swaps the resized or optimized copy for the original image.
export const unwrapYahooImage = createUnwrapper({
  subdomains: 'yimg.com',
  ignoreLinkFragment: true,
  unwrap: (url) => {
    const source = readPathSource(url.pathname, sourcePathRegex)

    if (!source) {
      return
    }

    return resolvePathTarget(url, source)
  },
})
