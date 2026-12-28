import { isAnyOf } from 'trousse'
import { createUnwrapper } from '../utils/factories.js'
import { readParamTarget } from '../utils/targets.js'

const pathRegex = /^\/(?:m|ml|dl)\/?$/i

// Google and YouTube add these to the target on its way to the consent page and back.
const consentParamsRegex = /(?<=[?&])(?:cbrd|ucbcb)=[^&#]*&?/gi
const danglingSeparatorRegex = /[?&](?=#|$)/

// Google and YouTube consent page, whose `/m`, `/ml` and `/dl` links a site owner copies from the
// address bar (consent.youtube.com/m?continue=<target>, consent.google.<TLD>/ml?continue=<target>).
export const unwrapGoogleConsent = createUnwrapper({
  brands: 'google',
  hosts: 'consent.youtube.com',
  match: /^consent\.(?:google\.|youtube\.com$)/,
  unwrap: (url, options) => {
    if (!isAnyOf(url.pathname, pathRegex)) {
      return
    }

    const target = readParamTarget(url, 'continue', options)

    return target?.replace(consentParamsRegex, '').replace(danglingSeparatorRegex, '')
  },
})
