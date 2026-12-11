import { createPathUnwrapper } from '../utils/factories.js'
import { encodedSchemePattern } from '../utils/patterns.js'

const sourcePrefixRegex = new RegExp(`^/.*?(?=${encodedSchemePattern}.+$)`, 'i')

// Podigee image resizer for podcast art (images.podigee-cdn.net/<options>/<source>).
// Opt-in: unwrapping swaps the resized or optimized copy for the original image.
export const unwrapPodigee = createPathUnwrapper({
  subdomains: 'podigee-cdn.net',
  ignoreLinkFragment: true,
  prefix: sourcePrefixRegex,
})
