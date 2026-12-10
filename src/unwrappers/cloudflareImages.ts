import { parseUrl, repairUrl, resolveUrl } from 'trousse'
import { resolvePathTarget } from '../pathTarget.js'
import { createUnwrapper, encodedSchemePattern } from '../utils.js'

// The resizing source is an absolute url or a path on the zone's own origin.
const imagePathRegex = /^\/cdn-cgi\/image\/[^/]+\/(?<source>.+)$/i
const plainPathRegex = new RegExp(`^/cdn-cgi/plain/(?<source>${encodedSchemePattern}.+)$`, 'i')

// Cloudflare image paths on any zone, in two shapes:
// - Image Resizing (<zone>/cdn-cgi/image/<options>/<source>).
// - Passthrough (<zone>/cdn-cgi/plain/<source>).
// Opt-in: unwrapping swaps the resized or optimized copy for the original image.
export const unwrapCloudflareImages = createUnwrapper({
  anyHost: true,
  ignoreLinkFragment: true,
  unwrap: (url) => {
    const image = imagePathRegex.exec(url.pathname)?.groups?.source

    if (image) {
      return parseUrl(resolveUrl(repairUrl(resolvePathTarget(url, image), url.origin), url.origin))
        ?.href
    }

    const plain = plainPathRegex.exec(url.pathname)?.groups?.source

    if (!plain) {
      return
    }

    return resolvePathTarget(url, plain)
  },
})
