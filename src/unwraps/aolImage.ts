import { resolvePathTarget } from '../pathTarget.js'
import { createUnwrapper, readPathSource } from '../utils.js'

const sourcePathRegex = /^\/[^/]+\/[^/]+\/(?<source>https?(?::|%(?:25)?3a).+)$/i

// AOL image transform (hermes.media.transform.aol.com/<signature>/<options>/<source>).
// Opt-in: unwrapping swaps the resized or optimized copy for the original image.
export const unwrapAolImage = createUnwrapper({
  hosts: 'hermes.media.transform.aol.com',
  ignoreLinkFragment: true,
  unwrap: (url) => {
    const source = readPathSource(url.pathname, sourcePathRegex)

    if (!source) {
      return
    }

    return resolvePathTarget(url, source)
  },
})
