import { encodedSchemePattern } from '../constants.js'
import { createPathUnwrapper } from '../utils/factories.js'

const sourcePrefixRegex = new RegExp(`^/\\d+x\\d+/+(?=${encodedSchemePattern})`, 'i')

// Image proxy of the Steem and Hive blogs (steemitimages.com/<width>x<height>/<source>). A path
// without a size holds an uploaded image.
// Opt-in: unwrapping swaps the resized or optimized copy for the original image.
export const unwrapSteemitImage = createPathUnwrapper({
  domains: ['images.hive.blog', 'steemitimages.com'],
  ignoreLinkFragment: true,
  prefix: sourcePrefixRegex,
})
