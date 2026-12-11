import { createQueryUnwrapper } from '../utils/factories.js'

// igafnl.com newsletter click tracker (igafnl.com/click?redirect=<target>&dID=<n>&hashId=<hash>).
// Opt-in: unwrapping removes the sender's click count.
export const unwrapIgafnl = createQueryUnwrapper({
  hosts: 'igafnl.com',
  path: '/click',
  params: ['redirect'],
})
