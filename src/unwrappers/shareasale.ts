import { createQueryUnwrapper } from '../utils/factories.js'

// ShareASale affiliate redirect (shareasale.com/r.cfm?urllink=<target>).
// Opt-in: unwrapping drops the publisher's commission.
export const unwrapShareasale = createQueryUnwrapper({
  hosts: 'shareasale.com',
  path: '/r.cfm',
  params: ['urllink'],
})
