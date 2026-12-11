import { createQueryUnwrapper } from '../utils/factories.js'

// Awin affiliate redirect ([www.]awin1.com/cread.php?ued=<target> or ?p=<target>, and
// [www.]awin1.com/awclick.php?p=<target> or ?ued=<target>).
// Opt-in: unwrapping drops the publisher's commission.
export const unwrapAwin = createQueryUnwrapper({
  hosts: 'awin1.com',
  path: ['/cread.php', '/awclick.php'],
  params: ['ued', 'p'],
})
