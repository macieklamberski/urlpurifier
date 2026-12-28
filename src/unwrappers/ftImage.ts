import { encodedSchemePattern } from '../constants.js'
import { createUnwrapper } from '../utils/factories.js'
import { readPathTarget } from '../utils/targets.js'

const sourcePrefixRegex = new RegExp(
  `^/(?:__origami/service/image/v2/images|v3/image)/raw/(?=${encodedSchemePattern})`,
  'i',
)

// Financial Times image service (images.ft.com/v3/image/raw/<source>?<options>, and its older
// www.ft.com/__origami/service/image/v2/images/raw/<source>?<options>).
// Opt-in: unwrapping swaps the resized or optimized copy for the original image.
export const unwrapFtImage = createUnwrapper({
  hosts: ['images.ft.com', 'www.ft.com'],
  ignoreLinkFragment: true,
  unwrap: (url, options) => {
    return readPathTarget(url, sourcePrefixRegex, { ...options, suffix: '' })
  },
})
