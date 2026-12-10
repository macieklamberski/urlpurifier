import { createPathUnwrapper } from '../pathTarget.js'

const sourcePrefixRegex = /^\/.*?(?=https?(?::|%(?:25)?3a).+$)/i

// Podigee image resizer for podcast art (images.podigee-cdn.net/<options>/<source>).
// Opt-in: unwrapping swaps the resized or optimized copy for the original image.
export const unwrapPodigee = createPathUnwrapper({
  subdomains: 'podigee-cdn.net',
  ignoreLinkFragment: true,
  prefix: sourcePrefixRegex,
})
