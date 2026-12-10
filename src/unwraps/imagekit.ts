import { createPathUnwrapper } from '../pathTarget.js'

const sourcePrefixRegex = /^\/.*?(?=https?(?::|%(?:25)?3a).+$)/i

// ImageKit web proxy (ik.imagekit.io/<id>/[tr:<options>/]<source>).
// Opt-in: unwrapping swaps the resized or optimized copy for the original image.
export const unwrapImagekit = createPathUnwrapper({
  hosts: 'ik.imagekit.io',
  ignoreLinkFragment: true,
  prefix: sourcePrefixRegex,
})
