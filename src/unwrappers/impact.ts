import { isAnyOf, isSubdomainOf } from 'trousse'
import { createUnwrapper } from '../utils/factories.js'
import { isFoldedHostOf } from '../utils/hosts.js'
import { isHttpTarget, readParamTarget } from '../utils/targets.js'

const syncHosts = 'ojrq.net'
const pathRegex = /^\/c\/\d+\/\d+\/\d+$/i
const sjvPathRegex = /^\/[A-Za-z0-9]{5,6}$/
const pxfPathRegex = /^\/(?:c\/\d+\/\d+.*|[A-Za-z0-9]+)?$/i

// Impact click tracker on any host (<host>/c/<publisher id>/<ad id>/<campaign id>?u=<target>),
// /<short code>?u= on its sjv.io and pxf.io click domains, /?u= or a longer /c/ path on pxf.io,
// and the cookie-sync hop every /c/ click passes through (ojrq.net/p/?return=<the /c/ url>).
// Opt-in: unwrapping drops the publisher's commission. Merchants run it on their own hosts.
export const unwrapImpact = createUnwrapper({
  anyHost: true,
  unwrap: (url, options) => {
    const isSjvPath = isSubdomainOf(url, 'sjv.io') && sjvPathRegex.test(url.pathname)
    const isPxfPath = isSubdomainOf(url, 'pxf.io') && pxfPathRegex.test(url.pathname)
    const isSyncPath = isFoldedHostOf(url, syncHosts) && isAnyOf(url.pathname, '/p/')

    if (!pathRegex.test(url.pathname) && !isSjvPath && !isPxfPath && !isSyncPath) {
      return
    }

    const target = readParamTarget(url, isSyncPath ? 'return' : 'u', options)

    if (isHttpTarget(target, options)) {
      return target
    }
  },
})
