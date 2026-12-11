import { createPathUnwrapper } from '../utils/factories.js'

const clickPrefixRegex = /^\/[A-Za-z0-9]+\/e=[^/]*\/(?=https?:(?:\/|%2f).*$)/i

// GroupMail email click tracker (lnk.ie/<code>/e=<recipient email>/<target>). The target's own
// query and fragment are the url's.
// Opt-in: unwrapping removes the sender's click count.
export const unwrapGroupMail = createPathUnwrapper({
  hosts: 'lnk.ie',
  targets: { encoded: true },
  prefix: clickPrefixRegex,
})
