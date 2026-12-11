import { hasQueryParam, isAnyOf, isHttpUrl } from 'trousse'
import { createUnwrapper } from '../utils/factories.js'
import { readParamTarget } from '../utils/targets.js'

// HasOffers (TUNE) affiliate click on any host
// (<network>.go2cloud.org/aff_c?offer_id=<id>&aff_id=<id>&url=<target>).
// Opt-in: unwrapping drops the publisher's commission. Networks run it on their own hosts.
export const unwrapHasoffers = createUnwrapper({
  anyHost: true,
  lastSegment: 'aff_c',
  unwrap: (url, options) => {
    if (!isAnyOf(url.pathname, '/aff_c') || !hasQueryParam(url, 'offer_id')) {
      return
    }

    const target = readParamTarget(url, 'url', options)

    if (!target || !isHttpUrl(target)) {
      return
    }

    return target
  },
})
