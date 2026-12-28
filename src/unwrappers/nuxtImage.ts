import { decodePercent } from 'trousse'
import { encodedSchemePattern } from '../constants.js'
import { createUnwrapper } from '../utils/factories.js'
import { decodeEncodedScheme, isHttpTarget } from '../utils/targets.js'

const ipxPathRegex = new RegExp(`^/_ipx/[^/]+/(?<source>${encodedSchemePattern}.+)$`, 'i')

// Nuxt image resizer on any site (<site>/_ipx/<options>/<source>). A source that is a path on the
// site stays as it is.
// Opt-in: unwrapping swaps the resized or optimized copy for the original image.
export const unwrapNuxtImage = createUnwrapper({
  anyHost: true,
  ignoreLinkFragment: true,
  unwrap: (url, options) => {
    const source = ipxPathRegex.exec(url.pathname)?.groups?.source

    if (!source) {
      return
    }

    // The resizer decodes its path once, so a `%3F` starts the source's own query. It never reads
    // the link's query.
    const target = decodeEncodedScheme(decodePercent(source))

    if (!isHttpTarget(target, options)) {
      return
    }

    return target
  },
})
