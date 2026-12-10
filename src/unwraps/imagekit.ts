import { resolvePathTarget } from '../pathTarget.js'
import { createUnwrapper, encodedSchemePattern } from '../utils.js'

const sourcePathRegex = new RegExp(`^/.*?(?<source>${encodedSchemePattern}.+)$`, 'i')

// ImageKit web proxy (ik.imagekit.io/<id>/[tr:<options>/]<source>).
// Opt-in: unwrapping swaps the resized or optimized copy for the original image.
export const unwrapImagekit = createUnwrapper({
  hosts: 'ik.imagekit.io',
  ignoreLinkFragment: true,
  unwrap: (url) => {
    const source = sourcePathRegex.exec(url.pathname)?.groups?.source

    if (!source) {
      return
    }

    return resolvePathTarget(url, source)
  },
})
