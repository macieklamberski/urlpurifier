import { createUnwrapper } from '../utils/factories.js'
import { isFoldedHostOf } from '../utils/hosts.js'
import { readPathTarget } from '../utils/targets.js'

const measureHosts = ['claritaspod.com']

const measurePrefixRegex = /^\/measure\//i
const shortPrefixRegex = /^\/m\//i

// Claritas download measurement prefix (claritaspod.com/measure/<target>, also on
// www.claritaspod.com, and clrtpod.com/m/<target>), where the target drops its scheme.
// Opt-in: unwrapping removes the publisher's download counts.
export const unwrapClaritas = createUnwrapper({
  hosts: [...measureHosts, 'clrtpod.com'],
  unwrap: (url) => {
    if (isFoldedHostOf(url, measureHosts)) {
      return readPathTarget(url, measurePrefixRegex)
    }

    return readPathTarget(url, shortPrefixRegex)
  },
})
