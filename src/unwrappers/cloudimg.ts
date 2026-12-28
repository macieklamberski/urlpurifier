import { encodedSchemePattern } from '../constants.js'
import { createUnwrapper } from '../utils/factories.js'
import { readPathTarget } from '../utils/targets.js'

const queryOptionsPrefixRegex = new RegExp(`^/(?:v7/)?(?=${encodedSchemePattern})`, 'i')
const pathOptionsPrefixRegex = new RegExp(`^/.*?(?=${encodedSchemePattern})`, 'i')
// One watermark is `wat`, and several are `wat[1]`, `wat[2]`.
const watermarkRegex = /[?&]wat(?:(?:\[|%5b)\d+(?:\]|%5d))?=/i

// Cloudimage CDN, each customer on its own subdomain, with its options in the query
// (<token>.cloudimg.io/v7/<source>?<options>) or in the older path
// (<token>.cloudimg.io/<operation>/<size>/<filters>/<source>), where the query is the source's.
// A copy with a watermark (`wat`) stays wrapped.
// Opt-in: unwrapping swaps the resized or optimized copy for the original image.
export const unwrapCloudimg = createUnwrapper({
  subdomains: 'cloudimg.io',
  ignoreLinkFragment: true,
  unwrap: (url, options) => {
    if (!queryOptionsPrefixRegex.test(url.pathname)) {
      return readPathTarget(url, pathOptionsPrefixRegex, options)
    }

    if (watermarkRegex.test(url.search)) {
      return
    }

    return readPathTarget(url, queryOptionsPrefixRegex, { ...options, suffix: '' })
  },
})
