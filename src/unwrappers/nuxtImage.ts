import { decodePercent } from 'trousse'
import { encodedSchemePattern } from '../constants.js'
import { createUnwrapper } from '../utils/factories.js'
import { decodeEncodedScheme, isEncodedPathTarget, isHttpTarget } from '../utils/targets.js'

// A site with a base path serves the resizer under it.
const ipxPathRegex = new RegExp(
  `^(?:/[^/]+)*/_ipx/[^/]+/(?<source>${encodedSchemePattern}.+)$`,
  'i',
)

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

    // An encoded source holds its own query, so the link's is not part of it.
    const query = isEncodedPathTarget(source) ? '' : url.search

    // The resizer decodes a source once, so its `%3F` starts the source's own query.
    const target = decodeEncodedScheme(decodePercent(`${source}${query}`))

    if (!isHttpTarget(target, options)) {
      return
    }

    return target
  },
})
