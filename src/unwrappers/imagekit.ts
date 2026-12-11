import { createPathUnwrapper } from '../utils/factories.js'
import { encodedSchemePattern } from '../utils/patterns.js'

const sourcePrefixRegex = new RegExp(`^/.*?(?=${encodedSchemePattern}.+$)`, 'i')

// ImageKit web proxy (ik.imagekit.io/<id>/[tr:<options>/]<source>).
// Opt-in: unwrapping swaps the resized or optimized copy for the original image.
export const unwrapImagekit = createPathUnwrapper({
  hosts: 'ik.imagekit.io',
  ignoreLinkFragment: true,
  prefix: sourcePrefixRegex,
})
