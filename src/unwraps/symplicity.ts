import { resolvePathTarget } from '../pathTarget.js'
import { createUnwrapper, hexIdPattern } from '../utils.js'

// The target follows `realurl=` in the path unencoded, often with a single slash after the scheme.
const clickPathRegex = new RegExp(
  String.raw`^/(?:t/[a-z]+|track)/${hexIdPattern}/\d+/realurl=(?<target>https?:.*)$`,
  'i',
)

// Symplicity email click tracker (ct.symplicity.com/t/<office>/<32 hex>/<n>/realurl=<target>, also
// <school>-csm.symplicity.com/track/<32 hex>/<n>/realurl=<target>).
// Opt-in: unwrapping removes the sender's click count.
export const unwrapSymplicity = createUnwrapper({
  hosts: ['ct.symplicity.com', 'law-pacific-csm.symplicity.com', 'umd-csm.symplicity.com'],
  targets: { encoded: true },
  unwrap: (url) => {
    const match = clickPathRegex.exec(url.pathname)

    if (!match?.groups) {
      return
    }

    return resolvePathTarget(url, match.groups.target)
  },
})
