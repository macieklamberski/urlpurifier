import { createUnwrapper } from '../utils/factories.js'
import { isFoldedHostOf } from '../utils/hosts.js'
import { readPathTarget } from '../utils/targets.js'

const ptsHosts = ['podtrac.com', 'podtrac.net']

// Feeds also write a stray dot after the extension, `redirect.mp3./<target>`, or no slash before
// a target with a scheme, `redirect.mp3https://<target>`. Podtrac forwards both.
const dtsPrefixRegex = /^\/(?:pts\/)?redirect\.[a-z0-9]+?(?:\.?\/|(?=https?:))/i
const ptsPrefixRegex = /^\/pts\/redirect\.[a-z0-9]+?(?:\.?\/|(?=https?:))/i
const ptsQueryPathRegex = /^\/pts\/redirect\.[a-z0-9]+\/?$/i
const httpQueryRegex = /^\?https?:/i
// The first segment on play.podtrac.com is a free-form show slug, such as `npr-510253`.
const playPrefixRegex = /^\/[^/]*\//

// Podtrac download prefix: dts.podtrac.com/[pts/]redirect.<ext>/<target>, also on
// dts.podtrac.nytimes.com, [www.]podtrac.com and [www.]podtrac.net/pts/redirect.<ext>[/?]<target>,
// and play.podtrac.com/<show>/<target>.
// Opt-in: unwrapping removes the publisher's download counts.
export const unwrapPodtrac = createUnwrapper({
  hosts: ['dts.podtrac.nytimes.com', 'dts.podtrac.com', 'play.podtrac.com', ...ptsHosts],
  targets: { encoded: true },
  unwrap: (url, options) => {
    // The New York Times host answers 301 to https://dts.podtrac.com, so its targets get https.
    if (isFoldedHostOf(url, 'dts.podtrac.nytimes.com')) {
      return readPathTarget(url, dtsPrefixRegex)
    }

    if (isFoldedHostOf(url, 'dts.podtrac.com')) {
      return readPathTarget(url, dtsPrefixRegex, { ...options, scheme: 'inherit' })
    }

    if (isFoldedHostOf(url, 'play.podtrac.com')) {
      return readPathTarget(url, playPrefixRegex, { ...options, scheme: 'inherit' })
    }

    if (
      isFoldedHostOf(url, ptsHosts) &&
      ptsQueryPathRegex.test(url.pathname) &&
      httpQueryRegex.test(url.search)
    ) {
      return url.search.slice(1)
    }

    return readPathTarget(url, ptsPrefixRegex, { ...options, scheme: 'inherit' })
  },
})
