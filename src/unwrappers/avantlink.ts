import { createQueryUnwrapper } from '../utils/factories.js'

// AvantLink affiliate click redirect (www.avantlink.com/click.php?url=<target>, also on
// classic.avantlink.com, www-staging.avantlink.com and the bare domain).
// Opt-in: unwrapping drops the publisher's commission.
export const unwrapAvantlink = createQueryUnwrapper({
  hosts: ['avantlink.com', 'classic.avantlink.com', 'www-staging.avantlink.com'],
  path: '/click.php',
  params: ['url'],
})
