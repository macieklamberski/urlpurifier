import { encodedSchemePattern } from '../constants.js'
import { createUnwrapper } from '../utils/factories.js'
import { readPathSource, resolvePathTarget } from '../utils/targets.js'

const sourcePathRegex = new RegExp(
  `^/.*?/(?:api/res|mysterio/api)/.*?(?<source>${encodedSchemePattern}.+)$`,
  'i',
)

// Yahoo image API (s.yimg.com/<namespace>/api/res/<version>/<options>/<source> and
// s.yimg.com/<namespace>/mysterio/api/<signature>/<network>/<options>/<source>).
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
