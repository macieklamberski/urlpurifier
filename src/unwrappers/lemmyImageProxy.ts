import { createQueryUnwrapper } from '../utils/factories.js'

// Lemmy image proxy (<instance>/api/v3/image_proxy?url=<source>, or /api/v4/image/proxy from
// Lemmy 1.0). Each instance runs on its own host, so the exact path and an http `url` are the
// guard, not the host.
// Opt-in: unwrapping swaps the resized or optimized copy for the original image.
export const unwrapLemmyImageProxy = createQueryUnwrapper({
  anyHost: true,
  lastSegment: ['image_proxy', 'proxy'],
  path: ['/api/v3/image_proxy', '/api/v4/image/proxy'],
  params: 'url',
  ignoreLinkFragment: true,
})
