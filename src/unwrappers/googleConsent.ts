import { filterQuery, isAnyOf, parseResolvedUrl, toRawUrl } from 'trousse'
import { createUnwrapper } from '../utils/factories.js'
import { readParamTarget, repairTarget } from '../utils/targets.js'

const pathRegex = /^\/(?:m|ml|dl)\/?$/i

// Google and YouTube add these to the target on its way to the consent page and back.
const consentParams = ['cbrd', 'ucbcb']

// Google and YouTube consent page, whose `/m`, `/ml` and `/dl` links a site owner copies from the
// address bar (consent.youtube.com/m?continue=<target>, consent.google.<TLD>/ml?continue=<target>).
// Opt-in: `/dl` shows the page where a visitor sets their consent, and unwrapping skips it.
export const unwrapGoogleConsent = createUnwrapper({
  brands: 'google',
  hosts: 'consent.youtube.com',
  match: /^consent\.(?:google\.|youtube\.com$)/,
  unwrap: (url, options) => {
    if (!isAnyOf(url.pathname, pathRegex)) {
      return
    }

    const target = readParamTarget(url, 'continue', options)
    const targetUrl = target
      ? parseResolvedUrl(repairTarget(toRawUrl(target), undefined, options))
      : undefined

    if (!targetUrl) {
      return
    }

    targetUrl.search = filterQuery(targetUrl, (name) => !isAnyOf(name, consentParams))

    return targetUrl.href
  },
})
