import { createUnwrapper } from '../utils/factories.js'
import { appendLinkFragment, resolvePathTarget, restoreScheme } from '../utils/targets.js'

const pathRegex = /^\/(?:\d{14}|\d{4}\.\d{2}\.\d{2}-\d{6}|o\/[^/]+|newest)\/(?<target>.+)$/i
const escapedQueryRegex = /%3F/i
const selectionHashRegex = /^#selection-\d+\.\d+-\d+\.\d+$/i

// archive.today snapshot (archive.ph/<timestamp>/<target>, archive.ph/o/<id>/<target> and
// archive.ph/newest/<target>, on every archive.today mirror domain).
// Opt-in: unwrapping returns the live page, not the copy.
export const unwrapArchiveToday = createUnwrapper({
  hosts: [
    'archive.is',
    'archive.ph',
    'archive.today',
    'archive.md',
    'archive.fo',
    'archive.vn',
    'archive.li',
  ],
  ignoreLinkFragment: true, // archive.today's own `#selection-` highlight points into the snapshot
  unwrap: (url, options) => {
    const match = pathRegex.exec(url.pathname)

    if (!match?.groups) {
      return
    }

    // A link can escape the target's own `?` and `#` as `%3F` and `%23` in the path.
    const target = resolvePathTarget(
      url,
      match.groups.target.replace(escapedQueryRegex, '?').replace('%23', '#'),
    )

    // An older /o/ link carries an http target with no scheme at all.
    const unwrapped = restoreScheme(target, 'http', options)

    if (!unwrapped) {
      return
    }

    return selectionHashRegex.test(url.hash) ? unwrapped : appendLinkFragment(url, unwrapped)
  },
})
