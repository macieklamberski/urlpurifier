import { createPathUnwrapper } from '../utils/factories.js'

// Partnerize affiliate click (prf.hn/click/camref:<id>/destination:<target>, also on a merchant's
// subdomain). Sub id segments such as pubref sit between the two, and one can hold a raw url.
// Opt-in: unwrapping drops the publisher's commission.
export const unwrapPartnerize = createPathUnwrapper({
  domains: 'prf.hn',
  prefix: /^\/click\/(?:[^/]*\/)*?destination(?::|%3A)/i,
})
