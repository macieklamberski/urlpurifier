import { encodedSchemePattern } from '../constants.js'
import { createPathUnwrapper } from '../utils/factories.js'

const sourcePrefixRegex = new RegExp(`^/photos/[^/]+/(?=${encodedSchemePattern})`, 'i')

// Micro.blog image resizer (micro.blog/photos/<size>/<source>).
// Opt-in: unwrapping swaps the resized or optimized copy for the original image.
export const unwrapMicroBlogImage = createPathUnwrapper({
  hosts: ['cdn.micro.blog', 'micro.blog'],
  ignoreLinkFragment: true,
  prefix: sourcePrefixRegex,
})
