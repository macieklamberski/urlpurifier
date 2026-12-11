import { createPathUnwrapper } from '../utils/factories.js'
import { encodedSchemePattern } from '../utils/patterns.js'

const sourcePrefixRegex = new RegExp(`^/dynamic/image/.*?(?=${encodedSchemePattern}.+$)`, 'i')

// dev.to image optimizer (media2.dev.to/dynamic/image/<options>/<source>).
// Opt-in: unwrapping swaps the resized or optimized copy for the original image.
export const unwrapDevToImage = createPathUnwrapper({
  subdomains: 'dev.to',
  ignoreLinkFragment: true,
  prefix: sourcePrefixRegex,
})
