import { createUnwrapper } from '../utils/factories.js'
import { hasHttpScheme, readPathTarget } from '../utils/targets.js'

const prefixRegex = /^\/go\/(?:[^/]+\/)*?-\//i

// BBC click redirect ([www.|news.]bbc.co.uk/go/<source>/-/<target>), the target a page on the same
// host, such as `news/health-11930979`, or a full url of another site.
export const unwrapBbcGo = createUnwrapper({
  hosts: ['www.bbc.co.uk', 'news.bbc.co.uk'],
  unwrap: (url, options) => {
    const target = readPathTarget(url, prefixRegex)

    if (!target || hasHttpScheme(target, options)) {
      return target
    }

    return `/${target}`
  },
})
