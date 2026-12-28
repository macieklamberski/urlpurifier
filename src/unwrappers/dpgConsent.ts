import { getQueryParam, isAnyOf, parseResolvedUrl, toRawUrl } from 'trousse'
import { createUnwrapper } from '../utils/factories.js'
import { readParamTarget, repairTarget } from '../utils/targets.js'

const consentPathRegex = /^\/consent\/?$/i
const sitePathRegex = /^\/(?![/\\])/

// DPG Media's consent page
// (myprivacy.dpgmedia.nl/consent?callbackUrl=<site>/<accept page>?redirectUri=<path>). The callback
// is the site's page that records the consent, so the target is its site with the path.
export const unwrapDpgConsent = createUnwrapper({
  hosts: ['myprivacy.dpgmedia.be', 'myprivacy.dpgmedia.nl'],
  unwrap: (url, options) => {
    if (!isAnyOf(url.pathname, consentPathRegex)) {
      return
    }

    const target = readParamTarget(url, 'callbackUrl', options)

    if (!target) {
      return
    }

    const callback = parseResolvedUrl(repairTarget(toRawUrl(target), undefined, options))
    const path = getQueryParam(callback, 'redirectUri')

    if (!callback || !path || !sitePathRegex.test(path)) {
      return
    }

    return `${callback.origin}${path}`
  },
})
