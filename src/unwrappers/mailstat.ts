import { createPathUnwrapper } from '../utils/factories.js'

// The target follows the message and link ids unencoded, often with a single slash after the
// scheme.
const clickPrefixRegex =
  /^\/tr\/(?:t\/[a-z0-9]+\/[a-z0-9]+|t2\/[a-z0-9]+\/[a-z0-9]+\/\d+)\/(?=https?:.*$)/i

// Mailstat email click tracker (mailstat.us/tr/t/<id>/<link>/<target>, also
// /tr/t2/<id>/<id>/<n>/<target>).
// Opt-in: unwrapping removes the sender's click count.
export const unwrapMailstat = createPathUnwrapper({
  hosts: 'mailstat.us',
  targets: { encoded: true },
  prefix: clickPrefixRegex,
})
