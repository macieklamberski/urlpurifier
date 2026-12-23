import { isAnyOf } from 'trousse'
import { createUnwrapper } from '../utils/factories.js'
import { readPathTarget } from '../utils/targets.js'

const schemePrefixRegex = /^\/(?<scheme>https?)\/[^/]+\//i

// Podkite download measurement prefix (growx.podkite.com/<scheme>/<show id>/<target>), where the
// target drops its scheme and the first segment names it.
// Opt-in: unwrapping removes the publisher's download counts.
export const unwrapPodkite = createUnwrapper({
  hosts: 'growx.podkite.com',
  unwrap: (url, options) => {
    const match = schemePrefixRegex.exec(url.pathname)

    if (!match?.groups) {
      return
    }

    return readPathTarget(url, schemePrefixRegex, {
      ...options,
      scheme: isAnyOf(match.groups.scheme, 'http') ? 'http' : 'https',
    })
  },
})
