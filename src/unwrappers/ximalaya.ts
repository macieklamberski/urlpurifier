import { parseResolvedUrl, toRawUrl } from 'trousse'
import { createQueryUnwrapper, createUnwrapper } from '../utils/factories.js'
import { repairTarget } from '../utils/targets.js'

const filePathRegex = /^\/\/[^/]+$/
const targetHostRegex = /\.xmcdn\.com$/

const hosts = 'jt.ximalaya.com'

const extractTarget = createQueryUnwrapper({
  hosts,
  params: ['jt'],
  ignoreLinkFragment: true,
})

// Ximalaya download measurement prefix (jt.ximalaya.com//<file>?album_id=<id>&jt=<target>).
// Opt-in: unwrapping removes the publisher's download counts.
export const unwrapXimalaya = createUnwrapper({
  hosts,
  unwrap: (url, options) => {
    if (!filePathRegex.test(url.pathname)) {
      return
    }

    const target = extractTarget(url, options)

    if (!target) {
      return
    }

    // The prefix forwards only to Ximalaya's own audio hosts and answers 200 with no redirect for
    // any other target.
    const targetHost = parseResolvedUrl(
      repairTarget(toRawUrl(target), undefined, options),
    )?.hostname

    if (targetHost && targetHostRegex.test(targetHost)) {
      return target
    }
  },
})
