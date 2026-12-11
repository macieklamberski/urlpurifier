import { createQueryUnwrapper } from '../utils/factories.js'

// Ehub affiliate click (ehub.cz/system/scripts/click.php?a_aid=<id>&a_bid=<id>&desturl=<target>).
// Opt-in: unwrapping drops the publisher's commission.
export const unwrapEhub = createQueryUnwrapper({
  hosts: 'ehub.cz',
  path: '/system/scripts/click.php',
  params: ['desturl'],
})
