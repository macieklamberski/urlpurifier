import { isAnyOf } from 'trousse'
import { createUnwrapper } from '../utils/factories.js'
import { readParamTarget, readPathTarget } from '../utils/targets.js'

const prefixRegex = /^\/(?=https?(?::|%3A))/i

// RemovePaywall proxy (removepaywall.com/search?url=<target>, removepaywall.com/<target> and
// removepaywalls.com/<target>).
// Opt-in: unwrapping returns the live page, not the copy.
export const unwrapRemovePaywall = createUnwrapper({
  hosts: ['removepaywall.com', 'removepaywalls.com'],
  unwrap: (url, options) => {
    if (isAnyOf(url.pathname, '/search')) {
      return readParamTarget(url, 'url', options)
    }

    return readPathTarget(url, prefixRegex, options)
  },
})
