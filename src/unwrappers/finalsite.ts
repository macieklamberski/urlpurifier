import { hasQueryParam, isAnyOf } from 'trousse'
import { createUnwrapper } from '../utils/factories.js'
import { isHttpTarget, readParamTarget } from '../utils/targets.js'

const paths = ['/forward.cfm', '/cf_news/forward.cfm']

// Finalsite school website link counter on any host
// (<school host>/cf_news/forward.cfm?dest=<target>&destkey=<signature>). `destkey` signs the
// redirect and is not needed to reach the target. Each school runs the platform on its own host.
// Opt-in: unwrapping removes the site's count of which links get clicked.
export const unwrapFinalsite = createUnwrapper({
  anyHost: true,
  lastSegment: 'forward.cfm',
  unwrap: (url, options) => {
    if (!isAnyOf(url.pathname, paths) || !hasQueryParam(url, 'destkey')) {
      return
    }

    // A Finalsite email link nested unencoded in `dest` spills its own `dest` into this query, so
    // the last one holds the target.
    const target = readParamTarget(url, 'dest', { ...options, index: -1 })

    if (!isHttpTarget(target, options)) {
      return
    }

    return target
  },
})
