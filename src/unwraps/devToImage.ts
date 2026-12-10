import { createPathUnwrapper } from '../pathTarget.js'

const sourcePrefixRegex = /^\/dynamic\/image\/.*?(?=https?(?::|%(?:25)?3a).+$)/i

// dev.to image optimizer (media2.dev.to/dynamic/image/<options>/<source>).
// Opt-in: unwrapping swaps the resized or optimized copy for the original image.
export const unwrapDevToImage = createPathUnwrapper({
  subdomains: 'dev.to',
  ignoreLinkFragment: true,
  prefix: sourcePrefixRegex,
})
