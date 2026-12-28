import { isAnyOf } from 'trousse'
import { encodedSchemePattern } from '../constants.js'
import { createUnwrapper } from '../utils/factories.js'
import { readParamTarget, readPathTarget } from '../utils/targets.js'

const sourcePrefixRegex = new RegExp(`^/[^/]*/filters:[^/]+/(?=${encodedSchemePattern})`, 'i')

// Pocket image cache (pocket-image-cache.com/<size>/filters:<filters>/<source>, where the size can
// be empty, and pocket-image-cache.com/direct?url=<source>&resize=<size>).
// Opt-in: unwrapping swaps the resized or optimized copy for the original image.
export const unwrapPocketImage = createUnwrapper({
  hosts: 'pocket-image-cache.com',
  ignoreLinkFragment: true,
  unwrap: (url, options) => {
    if (isAnyOf(url.pathname, '/direct')) {
      return readParamTarget(url, 'url', options)
    }

    return readPathTarget(url, sourcePrefixRegex, options)
  },
})
