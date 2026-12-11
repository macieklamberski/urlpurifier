import { createQueryUnwrapper } from '../utils/factories.js'

// Skimlinks family affiliate redirect (go.redirectingat.com/?url=<target>, also on
// redirectingat.com and wordpress.redirectingat.com).
// Opt-in: unwrapping drops the publisher's commission.
export const unwrapRedirectingat = createQueryUnwrapper({
  hosts: ['redirectingat.com', 'go.redirectingat.com', 'wordpress.redirectingat.com'],
  path: '/',
  params: ['url'],
})
