import { createPathUnwrapper } from '../utils/factories.js'
import { encodedSchemePattern } from '../utils/patterns.js'

const sourcePrefixRegex = new RegExp(`^/.*?(?=${encodedSchemePattern}.+$)`, 'i')

// Hatena image scaler (cdn.image.st-hatena.com/image/scale/<signature>/<options>/<source>).
// Opt-in: unwrapping swaps the resized or optimized copy for the original image.
export const unwrapHatenaImage = createPathUnwrapper({
  hosts: 'cdn.image.st-hatena.com',
  ignoreLinkFragment: true,
  prefix: sourcePrefixRegex,
})
