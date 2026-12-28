import { encodedSchemePattern } from '../constants.js'
import { createPathUnwrapper } from '../utils/factories.js'

const sourcePrefixRegex = new RegExp(`^/.*?(?=${encodedSchemePattern}.+$)`, 'i')

// Hatena image scaler (cdn.image.st-hatena.com/image/scale/<signature>/<options>/<source>), and
// Hatena Bookmark's thumbnails
// (cdn-ak-scissors.b.st-hatena.com/image/square/<signature>/<options>/<source>).
// Opt-in: unwrapping swaps the resized or optimized copy for the original image.
export const unwrapHatenaImage = createPathUnwrapper({
  hosts: ['cdn.image.st-hatena.com', 'cdn-ak-scissors.b.st-hatena.com'],
  ignoreLinkFragment: true,
  prefix: sourcePrefixRegex,
})
