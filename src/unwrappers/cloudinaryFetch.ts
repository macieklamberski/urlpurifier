import { decodePercent } from 'trousse'
import { createUnwrapper } from '../utils/factories.js'
import { encodedSchemePattern } from '../utils/patterns.js'
import { decodeEncodedScheme, isEncodedPathTarget, readPathSource } from '../utils/targets.js'

// Cloudinary prefixes the path with the cloud name, Substack serves it from the root.
const fetchPathRegex = new RegExp(
  `^(?:/[^/]+)*/image/fetch/.*?(?<source>${encodedSchemePattern}.+)$`,
  'i',
)

// Cloudinary fetch on any delivery host, as Substack's substackcdn.com serves it
// (res.cloudinary.com/<cloud>/image/fetch/<options>/<source>).
// Opt-in: unwrapping swaps the resized or optimized copy for the original image.
export const unwrapCloudinaryFetch = createUnwrapper({
  anyHost: true,
  ignoreLinkFragment: true,
  unwrap: (url) => {
    const source = readPathSource(url.pathname, fetchPathRegex)

    if (!source) {
      return
    }

    // An encoded source holds its own query, so the link's is the proxy's, such as Jetpack's
    // `?resize=`.
    const query = isEncodedPathTarget(source) ? '' : url.search

    // Cloudinary decodes a fetch source once, so its `%3F` is the source's own query. A source
    // encoded twice, as Jetpack spells substackcdn.com's, is decoded once more.
    return decodeEncodedScheme(decodePercent(`${source}${query}`))
  },
})
