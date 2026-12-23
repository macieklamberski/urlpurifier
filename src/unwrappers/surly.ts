import { decodePercent } from 'trousse'
import { httpTargetRegex } from '../constants.js'
import { createUnwrapper } from '../utils/factories.js'
import { restoreScheme } from '../utils/targets.js'

// The partner's toolbar id, `AA` and six digits, may follow the target.
const pathRegex = /^\/o\/(?<target>[^/].*?)(?:\/AA\d{6})?$/i

// Sur.ly link toolbar (sur.ly/o/<target>/<partner id>, also on www.sur.ly), with the target's
// scheme usually dropped and the rest of it percent-encoded once.
// Opt-in: unwrapping drops the publisher's commission. The commission is the partner's toolbar
// earnings.
export const unwrapSurly = createUnwrapper({
  hosts: 'sur.ly',
  unwrap: (url, options) => {
    const match = pathRegex.exec(url.pathname)

    if (!match?.groups?.target) {
      return
    }

    const path = decodePercent(match.groups.target)

    // Sur.ly forwards every target over https, an http-only site too, as of 2026-10-06.
    if (httpTargetRegex.test(path)) {
      return path.replace(httpTargetRegex, 'https://')
    }

    return restoreScheme(path, 'https', options)
  },
})
