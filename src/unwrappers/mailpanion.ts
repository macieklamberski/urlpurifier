import { createQueryUnwrapper } from '../utils/factories.js'

// Mailpanion email click tracker (mailpanion.com/?destination=<target>).
// Opt-in: unwrapping removes the sender's click count.
export const unwrapMailpanion = createQueryUnwrapper({
  hosts: 'mailpanion.com',
  path: '/',
  params: ['destination'],
})
