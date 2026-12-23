import { createUnwrapper } from '../utils/factories.js'
import { isFoldedHostOf } from '../utils/hosts.js'
import { readPathTarget } from '../utils/targets.js'

const showPrefixRegex = /^\/d\/[^/]+\//i
const redirectPrefixRegex = /^\/(?:pts\/)?redirect\.mp3\//i

const showHosts = ['fdlyr.co']

// 5by5 network download measurement prefixes (fdlyr.co/d/<show>/<target>, and
// /redirect.mp3/<target> on d.5by5.net and d.ahoy.co, also /pts/redirect.mp3/<target>).
// Opt-in: unwrapping removes the publisher's download counts.
export const unwrapFiveByFive = createUnwrapper({
  hosts: [...showHosts, 'd.5by5.net', 'd.ahoy.co'],
  unwrap: (url, options) => {
    // The targets drop their scheme. Archived captures show every host forwarding them to http.
    if (isFoldedHostOf(url, showHosts)) {
      return readPathTarget(url, showPrefixRegex, { ...options, scheme: 'http' })
    }

    return readPathTarget(url, redirectPrefixRegex, { ...options, scheme: 'http' })
  },
})
