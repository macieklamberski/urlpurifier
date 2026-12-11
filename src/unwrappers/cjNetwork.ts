import { decodePercent } from 'trousse'
import { createQueryUnwrapper, createUnwrapper } from '../utils/factories.js'
import { resolvePathTarget } from '../utils/targets.js'

const hosts = [
  'dpbolvw.net',
  'tkqlhce.com',
  'anrdoezrs.net',
  'jdoqocy.com',
  'kqzyfj.com',
  'pntrac.com',
  'pjtra.com',
  'pntrs.com',
  'pntra.com',
  'gopjn.com',
  'pjatr.com',
  'qksrv.net',
]

// A click link is /click-<id>-<id>[-<timestamp>], /t/<token> or a single opaque token.
const clickPathRegex = /^\/(?:t\/)?[^/]+$/i

// Optional sid/<x>/ and fragment/<x>/ segments sit before the target, which is unencoded and
// sometimes has its scheme collapsed to https:/. The fragment segment is the target's anchor,
// percent-encoded once.
const deepLinkPathRegex =
  /^\/links\/\d+\/type\/(?:dlg|am)\/(?:sid\/[^/]*\/)?(?:fragment\/(?<fragment>[^/]*)\/)?(?<scheme>https?):\/\/?(?<target>.+)$/i

const extractUrlParam = createQueryUnwrapper({
  hosts,
  params: ['url', 'loc'],
})

// Commission Junction / CJ affiliate network redirects on rotating brand domains and their
// subdomains (/click-<pid>-<aid>?url=<target>, also the older loc=<target>, and the deep link
// /links/<pid>/type/dlg/[sid/<x>/][fragment/<x>/]<target>, also type/am).
// Opt-in: unwrapping drops the publisher's commission.
export const unwrapCjNetwork = createUnwrapper({
  hosts,
  unwrap: (url, options) => {
    const match = deepLinkPathRegex.exec(url.pathname)

    if (!match?.groups) {
      if (!clickPathRegex.test(url.pathname)) {
        return
      }

      return extractUrlParam(url, options)
    }

    const { fragment, scheme, target } = match.groups
    const hash = fragment ? `#${decodePercent(fragment)}` : ''

    return `${resolvePathTarget(url, `${scheme}://${target}`)}${hash}`
  },
})
