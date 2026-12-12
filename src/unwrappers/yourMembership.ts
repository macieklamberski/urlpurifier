import { getQueryParam, isAnyOf } from 'trousse'
import { createUnwrapper } from '../utils/factories.js'
import { isHttpTarget, readParamTarget } from '../utils/targets.js'

const ymlinkRegex = /^\d+$/

// YourMembership association email click tracker, served from each association's own domain
// (<association>/link.asp?e=<email>&job=<n>&ymlink=<n>&finalurl=<target>). A numeric `ymlink` and
// an http `finalurl` guard the shared path.
// Opt-in: unwrapping removes the sender's click count.
export const unwrapYourMembership = createUnwrapper({
  anyHost: true,
  lastSegment: 'link.asp',
  unwrap: (url, options) => {
    if (
      !isAnyOf(url.pathname, '/link.asp') ||
      !ymlinkRegex.test(getQueryParam(url, 'ymlink') ?? '')
    ) {
      return
    }

    const target = readParamTarget(url, 'finalurl', options)

    if (isHttpTarget(target, options)) {
      return target
    }
  },
})
