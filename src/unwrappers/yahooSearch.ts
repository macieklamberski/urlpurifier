import { createUnwrapper } from '../utils/factories.js'
import { decodePathTarget } from '../utils/targets.js'

const yahooPathRegex = /^(?:\/[^/]+)*\/RU=(?<target>[^/]+)\/RK=/i
const unencodedTargetRegex = /^(?:\/[^/]+)*\/RU=(?<target>https?:\/\/.+?)\/RK=/i

// Yahoo Search redirect (r.search.yahoo.com/.../RU=<URL-encoded-target>/RK=...), also with the
// target unencoded (.../RU=<target>/RK=...), and on a host per partner such as
// chicagotribune.search.yahoo.com.
export const unwrapYahooSearch = createUnwrapper({
  subdomains: 'search.yahoo.com',
  unwrap: (url) => {
    const match = yahooPathRegex.exec(url.pathname)

    if (match?.groups) {
      return decodePathTarget(match.groups.target)
    }

    const unencodedMatch = unencodedTargetRegex.exec(url.pathname)

    if (unencodedMatch?.groups) {
      return unencodedMatch.groups.target
    }
  },
})
