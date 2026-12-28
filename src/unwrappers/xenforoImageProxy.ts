import { getQueryParam } from 'trousse'
import { createUnwrapper } from '../utils/factories.js'
import { readParamTarget } from '../utils/targets.js'

const pathRegex = /^\/(?:[^/]*\/)*proxy\.php$/i
const signatureRegex = /^[0-9a-f]{32}$/i

// XenForo image proxy (<forum>/proxy.php?image=<source>&hash=<signature>), at the root or in a
// folder such as `/community/`. Each forum runs on its own host, so the script and its 32-digit
// signature are the guard. Opt-in: unwrapping swaps the proxied copy for the original image.
export const unwrapXenforoImageProxy = createUnwrapper({
  anyHost: true,
  lastSegment: 'proxy.php',
  ignoreLinkFragment: true,
  unwrap: (url, options) => {
    if (!pathRegex.test(url.pathname) || !signatureRegex.test(getQueryParam(url, 'hash') ?? '')) {
      return
    }

    return readParamTarget(url, 'image', options)
  },
})
