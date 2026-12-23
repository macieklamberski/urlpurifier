import { uuidPattern } from '../constants.js'
import { createUnwrapper } from '../utils/factories.js'
import { isFoldedHostOf } from '../utils/hosts.js'
import { readParamTarget, resolveArchivedTarget } from '../utils/targets.js'

// The collection, then a dd-mm-yyyyTHH:MM capture time.
const publicPathRegex =
  /^\/(?:browse|content)\/[^/]+\/\d{2}-\d{2}-\d{4}T\d{2}:\d{2}\/(?<target>.+)$/i

// The web archive browser takes the archive id in the path and the target in `url`.
const browsePathRegex = new RegExp(`^/en-US/wa/browse/${uuidPattern}$`, 'i')

// PageFreezer public web archive snapshot (public<n>.pagefreezer.com/{browse,content}/<collection>/
// <capture time>/<target> and us.pagefreezer.com/en-US/wa/browse/<archive id>?url=<target>).
// Opt-in: unwrapping returns the live page, not the copy.
export const unwrapPagefreezer = createUnwrapper({
  subdomains: 'pagefreezer.com',
  match: /^(?:public\d+|us)\.pagefreezer\.com$/,
  unwrap: (url, options) => {
    if (isFoldedHostOf(url, 'us.pagefreezer.com')) {
      if (!browsePathRegex.test(url.pathname)) {
        return
      }

      return readParamTarget(url, 'url', options)
    }

    const match = publicPathRegex.exec(url.pathname)

    if (!match?.groups?.target) {
      return
    }

    return resolveArchivedTarget(url, match.groups.target, options)
  },
})
