import { encodedSchemePattern } from '../constants.js'
import { createPathUnwrapper } from '../utils/factories.js'

const sourcePrefixRegex = new RegExp(`^(?:/(?!(?:id|wm):)[^/]+)*?/(?=${encodedSchemePattern})`, 'i')

// Optimole image CDN, each site on its own subdomain
// (<site key>.i.optimole.com/w:<width>/h:<height>/<options>/<source>). Two kinds stay wrapped: a
// picture moved to Optimole's storage (`id:`), whose source is gone, and one with a watermark
// (`wm:`).
// Opt-in: unwrapping swaps the resized or optimized copy for the original image.
export const unwrapOptimole = createPathUnwrapper({
  subdomains: 'i.optimole.com',
  ignoreLinkFragment: true,
  prefix: sourcePrefixRegex,
})
