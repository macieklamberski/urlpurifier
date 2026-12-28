import { encodedSchemePattern } from '../constants.js'
import { createPathUnwrapper } from '../utils/factories.js'

const sourcePrefixRegex = new RegExp(
  `^/(?:client2?|spai|stsp)/[^/]+/(?=${encodedSchemePattern})`,
  'i',
)

// ShortPixel image CDN (cdn.shortpixel.ai/client/<options>/<source>, also /client2/, /spai/ and
// /stsp/).
// Opt-in: unwrapping swaps the resized or optimized copy for the original image.
export const unwrapShortpixel = createPathUnwrapper({
  hosts: ['cdn.shortpixel.ai', 'cdn.shortpixel.net', 'sp-ao.shortpixel.ai'],
  ignoreLinkFragment: true,
  prefix: sourcePrefixRegex,
})
