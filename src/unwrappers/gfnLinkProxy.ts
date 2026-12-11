import { decodeBase64 } from 'trousse'
import { createQueryUnwrapper } from '../utils/factories.js'

// A forum root prefix, such as /forum/.
const pathRegex = /^(?:\/[^/]+)?\/redirect\/?$/i

// GoodForNothing Link Proxy add-on for XenForo, its leaving page
// (<forum host>/redirect/?to=<base64>, with or without the slash after redirect). Each forum runs
// on its own host, so the exact path and a base64 http `to` are the guard, not the host.
export const unwrapGfnLinkProxy = createQueryUnwrapper({
  anyHost: true,
  lastSegment: 'redirect',
  path: pathRegex,
  params: 'to',
  decode: decodeBase64,
  requireHttp: true,
})
