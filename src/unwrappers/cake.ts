import { hasQueryParam } from 'trousse'
import { createUnwrapper } from '../utils/factories.js'
import { isHttpTarget, readParamTarget } from '../utils/targets.js'

// CAKE affiliate click on any host (<tracking host>/?a=<affiliate>&c=<creative>&ckmrdr=<target>).
// Opt-in: unwrapping drops the publisher's commission. Networks and advertisers run it on their own
// hosts.
export const unwrapCake = createUnwrapper({
  anyHost: true,
  lastSegment: '',
  unwrap: (url, options) => {
    if (url.pathname !== '/' || !hasQueryParam(url, 'a') || !hasQueryParam(url, 'c')) {
      return
    }

    const target = readParamTarget(url, 'ckmrdr', options)

    if (!isHttpTarget(target, options)) {
      return
    }

    return target
  },
})
