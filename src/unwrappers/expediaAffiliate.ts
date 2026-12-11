import { createQueryUnwrapper } from '../utils/factories.js'

// Expedia Group affiliate link
// (expedia.com/affiliate?siteid=<id>&landingPage=<target>&camref=<id>).
// Opt-in: unwrapping drops the publisher's commission.
export const unwrapExpediaAffiliate = createQueryUnwrapper({
  hosts: 'expedia.com',
  path: '/affiliate',
  params: ['landingPage'],
})
