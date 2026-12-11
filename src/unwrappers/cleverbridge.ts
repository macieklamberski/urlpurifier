import { hasQueryParam } from 'trousse'
import { createUnwrapper } from '../utils/factories.js'
import { isHttpTarget, readParamTarget } from '../utils/targets.js'

const pathRegex = /^\/\d+\/cookie$/i

// Cleverbridge affiliate cookie redirect on any host
// (<store host>/<client id>/cookie?affiliate=<id>&redirectto=<target>).
// Opt-in: unwrapping drops the publisher's commission. Merchants run it on their own store hosts.
export const unwrapCleverbridge = createUnwrapper({
  anyHost: true,
  lastSegment: 'cookie',
  unwrap: (url, options) => {
    if (!pathRegex.test(url.pathname) || !hasQueryParam(url, 'affiliate')) {
      return
    }

    const target = readParamTarget(url, 'redirectto', options)

    if (!isHttpTarget(target, options)) {
      return
    }

    return target
  },
})
