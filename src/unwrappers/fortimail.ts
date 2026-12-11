import { hasQueryParam, isAnyOf } from 'trousse'
import { createUnwrapper } from '../utils/factories.js'
import { isHttpTarget, readParamTarget } from '../utils/targets.js'

// Fortinet FortiMail URL click protection on any host
// (<gateway host>/fmlurlsvc/?fewReq=<token>&url=<target>).
// Opt-in: unwrapping skips the gateway's click-time check of the target. Customers run it on their
// own hosts.
export const unwrapFortimail = createUnwrapper({
  anyHost: true,
  lastSegment: 'fmlurlsvc',
  unwrap: (url, options) => {
    if (!isAnyOf(url.pathname, '/fmlurlsvc/') || !hasQueryParam(url, 'fewReq')) {
      return
    }

    const target = readParamTarget(url, 'url', options)

    if (!isHttpTarget(target, options)) {
      return
    }

    return target
  },
})
