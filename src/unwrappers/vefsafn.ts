import { createUnwrapper } from '../utils/factories.js'
import { isFoldedHostOf } from '../utils/hosts.js'
import { resolveArchivedTarget } from '../utils/targets.js'

// Legacy replay on wayback.vefsafn.is: a 14-digit timestamp after the wayback prefix.
const waybackPathRegex = /^\/wayback\/\d{14}\/(?<target>.+)$/i

// Current replay on vefsafn.is: a 14-digit timestamp with an optional mp_ modifier after the
// language prefix.
const currentPathRegex = /^\/is\/\d{14}(?:mp_)?\/(?<target>.+)$/i

const currentHosts = ['vefsafn.is']

// Icelandic web archive snapshot, run by the National and University Library of Iceland
// (wayback.vefsafn.is/wayback/<timestamp>/<target> and vefsafn.is/is/<timestamp>[mp_]/<target>).
// Opt-in: unwrapping returns the live page, not the copy.
export const unwrapVefsafn = createUnwrapper({
  hosts: ['wayback.vefsafn.is', ...currentHosts],
  unwrap: (url, options) => {
    let match: RegExpExecArray | null = null

    if (isFoldedHostOf(url, 'wayback.vefsafn.is')) {
      match = waybackPathRegex.exec(url.pathname)
    }

    if (isFoldedHostOf(url, currentHosts)) {
      match = currentPathRegex.exec(url.pathname)
    }

    if (!match?.groups?.target) {
      return
    }

    return resolveArchivedTarget(url, match.groups.target, options)
  },
})
