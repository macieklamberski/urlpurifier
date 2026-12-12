import { hasQueryParam, isAnyOf } from 'trousse'
import { createUnwrapper } from '../utils/factories.js'
import { isHttpTarget, readParamTarget } from '../utils/targets.js'

// QUALITYCLICK partner software by NetSlave, run by each merchant on its own host
// (<host>/go.cgi?pid=<partner>&wmid=<id>&cpid=<id>&target=<target>). Other scripts also answer on
// `go.cgi`, so `pid`, `wmid` and an http `target` together are the guard, not the host.
// Opt-in: unwrapping drops the publisher's commission.
export const unwrapQualityClick = createUnwrapper({
  anyHost: true,
  lastSegment: 'go.cgi',
  unwrap: (url, options) => {
    if (!isAnyOf(url.pathname, '/go.cgi')) {
      return
    }

    if (!hasQueryParam(url, 'pid') || !hasQueryParam(url, 'wmid')) {
      return
    }

    const target = readParamTarget(url, 'target', options)

    if (isHttpTarget(target, options)) {
      return target
    }
  },
})
