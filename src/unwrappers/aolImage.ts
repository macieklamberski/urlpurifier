import { encodedSchemePattern } from '../constants.js'
import { createUnwrapper } from '../utils/factories.js'
import { isFoldedHostOf } from '../utils/hosts.js'
import { readParamTarget, readPathSource, resolvePathTarget } from '../utils/targets.js'

const transformHosts = 'hermes.media.transform.aol.com'
const dimsHosts = [
  'o.aolcdn.com',
  'o1.aolcdn.com',
  'o2.aolcdn.com',
  'o3.aolcdn.com',
  'o4.aolcdn.com',
  'o5.aolcdn.com',
  's.aolcdn.com',
]

const transformPathRegex = new RegExp(`^/[^/]+/[^/]+/(?<source>${encodedSchemePattern}.+)$`, 'i')
// `/images/dims3/`, `/dims-<name>/dims3/`, `/dims-<name>/` or `/dims/`, then a client and options.
const dimsPathRegex = new RegExp(
  `^/(?:images/dims3|dims(?:-[a-z]+)?)/(?:[^/]+/)+?(?<source>${encodedSchemePattern}.+)$`,
  'i',
)
const dimsQueryPathRegex = /^\/images\/dims\/?$/i

// AOL image transform (hermes.media.transform.aol.com/<signature>/<options>/<source>), and its
// older dims resizer on {o,o1 to o5,s}.aolcdn.com, with the source in the path
// (/{images/dims3,dims-shared/dims3,dims-global/dims3,dims}/<client>/<options>/<source>) or in the
// query (/images/dims?image_uri=<source>&signature=...).
// Opt-in: unwrapping swaps the resized or optimized copy for the original image.
export const unwrapAolImage = createUnwrapper({
  hosts: [transformHosts, ...dimsHosts],
  ignoreLinkFragment: true,
  unwrap: (url, options) => {
    const isTransform = isFoldedHostOf(url, transformHosts)

    if (!isTransform && dimsQueryPathRegex.test(url.pathname)) {
      return readParamTarget(url, 'image_uri', options)
    }

    const source = readPathSource(url.pathname, isTransform ? transformPathRegex : dimsPathRegex)

    if (!source) {
      return
    }

    return resolvePathTarget(url, source)
  },
})
