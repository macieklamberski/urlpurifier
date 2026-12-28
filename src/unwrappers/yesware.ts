import { hexIdPattern } from '../constants.js'
import { createQueryUnwrapper, createUnwrapper } from '../utils/factories.js'
import { resolvePathTarget, restoreScheme } from '../utils/targets.js'

const trackPathRegex = new RegExp(
  String.raw`^/tt/[\da-f]{40}/${hexIdPattern}/${hexIdPattern}/(?<target>.+)$`,
  'i',
)
const linkPathRegex = new RegExp(String.raw`^/tl/[\da-f]{40}/${hexIdPattern}/${hexIdPattern}$`, 'i')

const hosts = ['t.yesware.com', 'app.yesware.com']

const extractLinkTarget = createQueryUnwrapper({
  hosts,
  params: ['ytl'],
})

// Yesware email click tracker (t.yesware.com/tt/<ids>/<target>, with the target's scheme dropped,
// also t.yesware.com/tl/<ids>?ytl=<target>, and both on app.yesware.com).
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
    // all since.
    return restoreScheme(resolvePathTarget(url, match.groups.target), 'https', options)
  },
})
