import { createQueryUnwrapper } from '../utils/factories.js'

// A forum root prefix, such as /forum/ or /boards/.
const pathRegex = /^(?:\/[^/]+)?\/redirect-to\/$/i

// vBulletin SEO add-on external link redirect, vBSEO and DragonByte SEO
// (<forum host>/redirect-to/?redirect=<target>). Each forum runs on its own host, so the exact
// path and an http `redirect` are the guard, not the host.
export const unwrapVbulletin = createQueryUnwrapper({
  anyHost: true,
  lastSegment: 'redirect-to',
  path: pathRegex,
  params: 'redirect',
  requireHttp: true,
})
