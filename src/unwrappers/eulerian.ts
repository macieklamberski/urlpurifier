import { createQueryUnwrapper } from '../utils/factories.js'

const pathRegex = /^\/dynclick\/[^/]+\/$/i

// Eulerian click redirect on any host
// (<advertiser host>/dynclick/<site>/?ept-publisher=<name>&eurl=<target>).
// Opt-in: unwrapping removes the click attribution. Advertisers run it on their own subdomains.
export const unwrapEulerian = createQueryUnwrapper({
  anyHost: true,
  path: pathRegex,
  params: 'eurl',
  requireHttp: true,
})
