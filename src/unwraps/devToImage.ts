import { resolvePathTarget } from '../pathTarget.js'
import { createUnwrapper, encodedSchemePattern } from '../utils.js'

const sourcePathRegex = new RegExp(`^/dynamic/image/.*?(?<source>${encodedSchemePattern}.+)$`, 'i')

// dev.to image optimizer (media2.dev.to/dynamic/image/<options>/<source>).
// Opt-in: unwrapping swaps the resized or optimized copy for the original image.
export const unwrapDevToImage = createUnwrapper({
  subdomains: 'dev.to',
  ignoreLinkFragment: true,
  unwrap: (url) => {
    const source = sourcePathRegex.exec(url.pathname)?.groups?.source

    if (!source) {
      return
    }

    return resolvePathTarget(url, source)
  },
})
