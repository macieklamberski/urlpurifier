import { getQueryParam, isAnyOf } from 'trousse'
import { createUnwrapper } from '../utils/factories.js'
import { isHttpTarget, readParamTarget } from '../utils/targets.js'

// 2Checkout affiliate redirect on secure.2checkout.com, secure.avangate.com and merchants' hosts:
// /affiliate.php?ACCOUNT=<merchant>&AFFILIATE=<id>&PATH=<target>. The path, both ids and an http
// `PATH` are the guard, not the host.
// Opt-in: unwrapping drops the publisher's commission.
export const unwrapTwoCheckout = createUnwrapper({
  anyHost: true,
  lastSegment: 'affiliate.php',
  unwrap: (url, options) => {
    if (!isAnyOf(url.pathname, '/affiliate.php')) {
      return
    }

    if (!getQueryParam(url, 'ACCOUNT') || !getQueryParam(url, 'AFFILIATE')) {
      return
    }

    const target = readParamTarget(url, 'PATH', options)

    if (!isHttpTarget(target, options)) {
      return
    }

    return target
  },
})
