import { createQueryUnwrapper } from '../utils/factories.js'

// Moshimo affiliate click (af.moshimo.com/af/c/click?url=<target>, also on c.af.moshimo.com,
// f.moshimo.com and the bare domain).
// Opt-in: unwrapping drops the publisher's commission.
export const unwrapMoshimo = createQueryUnwrapper({
  hosts: ['af.moshimo.com', 'c.af.moshimo.com', 'f.moshimo.com', 'moshimo.com'],
  path: '/af/c/click',
  params: ['url'],
})
