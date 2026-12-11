import { decodeBase64 } from 'trousse'
import { createQueryUnwrapper } from '../utils/factories.js'

// The blog home, or a WordPress install under up to two path segments, such as /blog/.
const pathRegex = /^\/(?:[^/]+\/){0,2}$/

// Feed Statistics WordPress plugin click counter on any blog
// (<blog home>/?feed-stats-url=<base64 target>&feed-stats-url-post-id=<id>). Each blog runs the
// plugin on its own host.
// Opt-in: unwrapping removes the site's count of which links get clicked.
export const unwrapFeedStatistics = createQueryUnwrapper({
  anyHost: true,
  path: pathRegex,
  params: 'feed-stats-url',
  decode: decodeBase64,
  requireHttp: true,
})
