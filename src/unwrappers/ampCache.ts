import { filterQuery, isAnyOf, startsWithAnyOf } from 'trousse'
import type { UrlUnwrapper } from '../types.js'
import { createUnwrapper } from '../utils/factories.js'
import { restoreScheme } from '../utils/targets.js'

const pathRegex = /^\/[cv]\/(?<secure>s\/)?(?<target>.+)$/i

const viewerParams = ['amp_gsa', 'amp_js_v', 'usqp']

const domains = 'cdn.ampproject.org'

const readTarget: UrlUnwrapper = (url, options = {}) => {
  const match = pathRegex.exec(url.pathname)

  if (!match?.groups) {
    return
  }

  const { secure, target } = match.groups
  const search = filterQuery(url, (name) => !isAnyOf(name, viewerParams))

  return restoreScheme(`${target}${search}`, secure ? 'https' : 'http', options)
}

const extractDocument = createUnwrapper({
  domains,
  unwrap: (url, options) => {
    if (!startsWithAnyOf(url.pathname, '/c/')) {
      return
    }

    return readTarget(url, options)
  },
})

// AMP cache (cdn.ampproject.org/{c,v}/[s/]<hostname>/<path>), `/c/` serving the document alone
// and `/v/` inside the AMP viewer. The `s/` segment marks an https target. The optional
// publisher subdomain is a hint; the path always carries the canonical hostname. The viewer's
// own query params are dropped, and on `/v/` so is the fragment, which holds the viewer's init
// params rather than the target's.
export const unwrapAmpCache = createUnwrapper({
  domains,
  ignoreLinkFragment: true, // The `/c/` document takes it through `extractDocument`
  unwrap: (url, options) => {
    return extractDocument(url, options) ?? readTarget(url, options)
  },
})
