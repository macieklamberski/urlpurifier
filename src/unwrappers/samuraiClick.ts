import { createQueryUnwrapper } from '../utils/factories.js'

// SamuraiClick affiliate link (www.samuraiclick.com/aclk?bid=<banner>&target=<target>).
// Opt-in: unwrapping drops the publisher's commission.
export const unwrapSamuraiClick = createQueryUnwrapper({
  hosts: 'www.samuraiclick.com',
  path: '/aclk',
  params: 'target',
})
