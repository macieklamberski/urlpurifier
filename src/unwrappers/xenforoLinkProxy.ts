import { getQueryParam } from 'trousse'
import { createUnwrapper } from '../utils/factories.js'
import { readParamTarget } from '../utils/targets.js'

const pathRegex = /^\/(?:[^/]*\/)*proxy\.php$/i
const signatureRegex = /^[0-9a-f]{32}$/i

// XenForo link proxy, which hides the forum's address from the linked site
// (<forum>/proxy.php?link=<target>&hash=<signature>), at the root or in a folder. Each forum runs
// on its own host, so the script and its 32-digit signature are the guard.
export const unwrapXenforoLinkProxy = createUnwrapper({
  anyHost: true,
  lastSegment: 'proxy.php',
  unwrap: (url, options) => {
    if (!pathRegex.test(url.pathname) || !signatureRegex.test(getQueryParam(url, 'hash') ?? '')) {
      return
    }

    return readParamTarget(url, 'link', options)
  },
})
