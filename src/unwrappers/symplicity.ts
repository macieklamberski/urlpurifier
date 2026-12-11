import { createPathUnwrapper } from '../utils/factories.js'
import { hexIdPattern } from '../utils/patterns.js'

// The target follows `realurl=` in the path unencoded, often with a single slash after the scheme.
const clickPrefixRegex = new RegExp(
  String.raw`^/(?:t/[a-z]+|track)/${hexIdPattern}/\d+/realurl=(?=https?:.*$)`,
  'i',
)

// Symplicity email click tracker (ct.symplicity.com/t/<office>/<32 hex>/<n>/realurl=<target>, also
// <school>-csm.symplicity.com/track/<32 hex>/<n>/realurl=<target>).
// Opt-in: unwrapping removes the sender's click count.
export const unwrapSymplicity = createPathUnwrapper({
  hosts: ['ct.symplicity.com', 'law-pacific-csm.symplicity.com', 'umd-csm.symplicity.com'],
  targets: { encoded: true },
  prefix: clickPrefixRegex,
})
