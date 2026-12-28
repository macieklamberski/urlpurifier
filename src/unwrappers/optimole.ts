import { encodedSchemePattern } from '../constants.js'
import { createPathUnwrapper } from '../utils/factories.js'

const sourcePrefixRegex = new RegExp(`^/.*?(?=${encodedSchemePattern})`, 'i')

// Optimole image CDN (<site key>.i.optimole.com/w:<width>/h:<height>/<options>/<source>). The host
// is the key of an agency that runs many insurance sites.
// Opt-in: unwrapping swaps the resized or optimized copy for the original image.
export const unwrapOptimole = createPathUnwrapper({
  hosts: 'mlxwx3bywoz1.i.optimole.com',
  ignoreLinkFragment: true,
  prefix: sourcePrefixRegex,
})
