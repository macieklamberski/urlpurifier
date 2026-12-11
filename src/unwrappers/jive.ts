import { createQueryUnwrapper } from '../utils/factories.js'

// Jive community external link redirect (<community host>/external-link.jspa?url=<target>). Each
// community runs on its own host, so the exact path and an http `url` are the guard, not the host.
export const unwrapJive = createQueryUnwrapper({
  anyHost: true,
  lastSegment: 'external-link.jspa',
  path: '/external-link.jspa',
  params: 'url',
  requireHttp: true,
})
