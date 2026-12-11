import { createQueryUnwrapper } from '../utils/factories.js'

// A forum root prefix, such as /forum/ or /en/.
const pathRegex = /^(?:\/[^/]+)?\/redirect\/$/i

// No External Links plugin for Invision Community, its redirect or leaving page
// (<forum host>/redirect/?to=<target>). Each forum runs on its own host, so the exact path and an
// http `to` are the guard, not the host.
export const unwrapInvisionNoExternalLinks = createQueryUnwrapper({
  anyHost: true,
  lastSegment: 'redirect',
  path: pathRegex,
  params: 'to',
  requireHttp: true,
})
