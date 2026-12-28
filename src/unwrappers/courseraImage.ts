import { encodedSchemePattern } from '../constants.js'
import { createUnwrapper } from '../utils/factories.js'
import { readPathTarget } from '../utils/targets.js'

const sourcePrefixRegex = new RegExp(
  `^/api/utilities/v1/imageproxy/(?=${encodedSchemePattern})`,
  'i',
)

// Coursera image proxy
// (d3njjcbhbojbot.cloudfront.net/api/utilities/v1/imageproxy/<source>?<options>).
// Opt-in: unwrapping swaps the resized or optimized copy for the original image.
export const unwrapCourseraImage = createUnwrapper({
  hosts: 'd3njjcbhbojbot.cloudfront.net',
  ignoreLinkFragment: true,
  unwrap: (url, options) => {
    return readPathTarget(url, sourcePrefixRegex, { ...options, suffix: '' })
  },
})
