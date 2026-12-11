import { createQueryUnwrapper, createUnwrapper } from '../utils/factories.js'
import { hexIdPattern } from '../utils/patterns.js'
import { resolvePathTarget } from '../utils/targets.js'

const trackPathRegex = new RegExp(
  String.raw`^/tt/[\da-f]{40}/${hexIdPattern}/${hexIdPattern}/(?<target>.+)$`,
  'i',
)
const linkPathRegex = new RegExp(String.raw`^/tl/[\da-f]{40}/${hexIdPattern}/${hexIdPattern}$`, 'i')

const hosts = 't.yesware.com'

const extractLinkTarget = createQueryUnwrapper({
  hosts,
  params: ['ytl'],
})

// Yesware email click tracker (t.yesware.com/tt/<ids>/<target>, with the target's scheme dropped,
// also t.yesware.com/tl/<ids>?ytl=<target>).
// Opt-in: unwrapping removes the sender's click count.
export const unwrapYesware = createUnwrapper({
  hosts,
  unwrap: (url, options) => {
    if (linkPathRegex.test(url.pathname)) {
      return extractLinkTarget(url, options)
    }

    const match = trackPathRegex.exec(url.pathname)

    if (!match?.groups?.target) {
      return
    }

    // Yesware keeps the scheme server-side: http on links archived before 2019, https on nearly
    // all since. The prefix also lets the url repair drop a `%20` before the target host.
    return resolvePathTarget(url, match.groups.target, 'https')
  },
})
