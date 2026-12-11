import { createQueryUnwrapper } from '../utils/factories.js'
import { hexIdPattern } from '../utils/patterns.js'

const clickPathRegex = new RegExp(`^/1/l/${hexIdPattern}$`, 'i')

// BuzzStream outreach email click tracker (tx.bz-mail-us1.com/1/l/<32 hex>?rl=<target>, also
// tx.bz-mail.com).
// Opt-in: unwrapping removes the sender's click count.
export const unwrapBuzzstream = createQueryUnwrapper({
  hosts: ['tx.bz-mail-us1.com', 'tx.bz-mail.com'],
  path: clickPathRegex,
  params: ['rl'],
})
