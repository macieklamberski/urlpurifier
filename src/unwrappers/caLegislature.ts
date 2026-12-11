import { createQueryUnwrapper } from '../utils/factories.js'

// California Legislature constituent email click tracker
// (lcmspubcontact.lc.ca.gov/PublicLCMS/LinkTracking.php?id=<link>&url=<target>).
// Opt-in: unwrapping removes the sender's click count.
export const unwrapCaLegislature = createQueryUnwrapper({
  hosts: 'lcmspubcontact.lc.ca.gov',
  path: '/PublicLCMS/LinkTracking.php',
  params: ['url'],
})
