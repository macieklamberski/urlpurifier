import { createUnwrapper } from '../utils/factories.js'
import { uuidPattern } from '../utils/patterns.js'
import { decodePathTarget } from '../utils/targets.js'

// The campaign id, a link hash, then the target percent-encoded as one path segment.
const pathRegex = new RegExp(`^/c/${uuidPattern}/[0-9a-f]{8}/(?<target>[^/]+)$`, 'i')

// Prezly email click tracker (prezlymail.com/c/<campaign id>/<link hash>/<encoded target>).
// Opt-in: unwrapping removes the sender's click count.
export const unwrapPrezly = createUnwrapper({
  hosts: 'prezlymail.com',
  unwrap: (url) => {
    const match = pathRegex.exec(url.pathname)

    if (!match?.groups?.target) {
      return
    }

    return decodePathTarget(match.groups.target)
  },
})
