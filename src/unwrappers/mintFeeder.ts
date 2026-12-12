import { getQueryParam, isAnyOf } from 'trousse'
import { createUnwrapper } from '../utils/factories.js'
import { isHttpTarget, readParamTarget } from '../utils/targets.js'

// Feeder pepper of the self-hosted Mint stats package, which counts clicks from a site's feed on
// its own host (<host>/feeder/?FeederAction=clicked&feed=<name>&seed=<target>). The exact path, the
// clicked action and an http `seed` are the guard. Captures from 2008 show it forwarding.
export const unwrapMintFeeder = createUnwrapper({
  anyHost: true,
  lastSegment: 'feeder',
  unwrap: (url, options) => {
    if (!isAnyOf(url.pathname, '/feeder/') || getQueryParam(url, 'FeederAction') !== 'clicked') {
      return
    }

    const target = readParamTarget(url, 'seed', options)

    if (isHttpTarget(target, options)) {
      return target
    }
  },
})
