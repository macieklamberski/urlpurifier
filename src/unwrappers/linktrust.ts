import { hasQueryParam, isAnyOf } from 'trousse'
import { createUnwrapper } from '../utils/factories.js'
import { isHttpTarget, readParamTarget } from '../utils/targets.js'

const params = ['url', 'u', 'nonencodedurl']

// LinkTrust affiliate click on networks' and merchants' own tracking hosts
// (<host>/click.track?CID=<campaign>&AFID=<affiliate>&url=<target>, also u and nonencodedurl).
// Opt-in: unwrapping drops the publisher's commission.
export const unwrapLinktrust = createUnwrapper({
  anyHost: true,
  lastSegment: 'click.track',
  unwrap: (url, options) => {
    const isClick = isAnyOf(url.pathname, '/click.track')

    if (!isClick || !hasQueryParam(url, 'CID') || !hasQueryParam(url, 'AFID')) {
      return
    }

    // A tracking link nested unencoded in a carrier spills its own carrier into this query, so the
    // last value holds the target.
    for (const param of params) {
      const target = readParamTarget(url, param, { ...options, index: -1 })

      if (isHttpTarget(target, options)) {
        return target
      }
    }
  },
})
