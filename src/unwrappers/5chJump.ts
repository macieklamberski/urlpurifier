import { createUnwrapper } from '../utils/factories.js'
import { isFoldedHostOf } from '../utils/hosts.js'
import { readPathTarget, readQueryTarget } from '../utils/targets.js'

const queryHosts = ['jump.5ch.net', 'jump.5ch.io', 'jump.2ch.net', 'jump5.ch']
const pathHosts = 'ime.nu'

const pathPrefixRegex = /^\//

// 5ch and 2ch leaving pages, which the forum's outbound links open:
// - jump.5ch.net/?<target>, the target written unencoded as the whole query.
// - ime.nu/<target>, the target without its scheme, which the page opens over http.
export const unwrap5chJump = createUnwrapper({
  hosts: [...queryHosts, pathHosts],
  unwrap: (url, options) => {
    if (isFoldedHostOf(url, pathHosts)) {
      return readPathTarget(url, pathPrefixRegex, { ...options, scheme: 'http' })
    }

    if (url.pathname !== '/') {
      return
    }

    return readQueryTarget(url)
  },
})
