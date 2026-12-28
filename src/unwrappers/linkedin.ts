import { createQueryUnwrapper } from '../utils/factories.js'

const shimPathRegex =
  /^\/(?:safety\/go|redir\/redirect)\/?$|^\/(?:redirect|nhome\/nus-redirect|nus-trk|e\/v2)$|^\/company\/[^/]+\/redirect$/i

// LinkedIn outbound link shims and click trackers, all with ?url=<target> on every linkedin.com
// host: /safety/go, /redir/redirect (both also with a trailing slash), /redirect,
// /nhome/nus-redirect, /nus-trk, /e/v2 and /company/<id>/redirect.
export const unwrapLinkedin = createQueryUnwrapper({
  domains: 'linkedin.com',
  path: shimPathRegex,
  params: ['url'],
})
