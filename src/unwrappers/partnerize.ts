import { createPathUnwrapper } from '../utils/factories.js'

// Partnerize affiliate click (prf.hn/click/camref:<id>/destination:<target>, also on a merchant's
// subdomain). Sub id segments such as pubref sit between the two.
// Opt-in: unwrapping drops the publisher's commission.
export const unwrapPartnerize = createPathUnwrapper({
  domains: 'prf.hn',
  prefix: /^\/click\/(?:[^/]+\/)*?destination:/i,
})
