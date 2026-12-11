import { createUnwrapper } from '../utils/factories.js'
import { decodePathTarget } from '../utils/targets.js'

const sourcePathRegex = /^\/(?<source>.+)$/

// Jetpack image CDN (i0.wp.com/<host>/<path>), which drops the source's scheme. Its own query holds
// only resize options.
// Opt-in: unwrapping swaps the resized or optimized copy for the original image.
export const unwrapJetpack = createUnwrapper({
  hosts: ['i0.wp.com', 'i1.wp.com', 'i2.wp.com', 'i3.wp.com'],
  ignoreLinkFragment: true,
  unwrap: (url) => {
    const source = sourcePathRegex.exec(url.pathname)?.groups?.source

    if (!source) {
      return
    }

    return decodePathTarget(source)
  },
})
