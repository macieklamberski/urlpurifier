import { decodeBase64, hasQueryParam } from 'trousse'
import { createUnwrapper } from '../utils/factories.js'
import { isHttpTarget, readDecodedParamTarget } from '../utils/targets.js'

// The exit tracker at the blog root or under one blog folder.
const pathRegex = /^(?:\/[^/]+)?\/exit\.php$/i

// Serendipity blog engine exit tracker, on each blog's own host
// (<host>/[<blog>/]exit.php?url=<base64>&entry_id=<n>). The url param is a base64-encoded target
// URL, and entry_id names the post holding the link.
// Opt-in: unwrapping removes the site's count of which links get clicked.
export const unwrapSerendipity = createUnwrapper({
  anyHost: true,
  lastSegment: 'exit.php',
  unwrap: (url, options) => {
    if (!pathRegex.test(url.pathname) || !hasQueryParam(url, 'entry_id')) {
      return
    }

    const target = readDecodedParamTarget(url, 'url', decodeBase64, options)

    if (isHttpTarget(target, options)) {
      return target
    }
  },
})
