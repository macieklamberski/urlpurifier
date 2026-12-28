import { encodedSchemePattern } from '../constants.js'
import { createPathUnwrapper } from '../utils/factories.js'

const sourcePrefixRegex = new RegExp(`^/i/[^/]+/(?=${encodedSchemePattern})`, 'i')

// Taringa's image proxy (ugc.kn3.net/i/<size>/<source>). The host is gone.
export const unwrapTaringaImage = createPathUnwrapper({
  hosts: 'ugc.kn3.net',
  ignoreLinkFragment: true,
  prefix: sourcePrefixRegex,
})
