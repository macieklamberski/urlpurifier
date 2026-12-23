import { isAnyOf } from 'trousse'
import { createQueryUnwrapper, createUnwrapper } from '../utils/factories.js'

// Zanox writes an unencoded target between double brackets, so the target's own `&` splits the
// outer query and only the raw query holds the whole target.
const openingRegex = /[?&]ulp=(?:\[\[|%5B%5B)/i
const bracketedRegex = /^(?<target>.+?)(?:\]\]|%5D%5D)/i

const hosts = 'ad.zanox.com'

const extractUlp = createQueryUnwrapper({
  hosts,
  path: '/ppc/',
  params: ['ULP', 'ulp'],
})

// Zanox affiliate click (ad.zanox.com/ppc/?<ad id>&ULP=<target>, also ulp=, and the deeplink form
// ULP=[[<target>]]).
// Opt-in: unwrapping drops the publisher's commission.
export const unwrapZanox = createUnwrapper({
  hosts,
  unwrap: (url, options) => {
    if (!isAnyOf(url.pathname, '/ppc/')) {
      return
    }

    const opening = openingRegex.exec(url.search)

    if (opening) {
      const rest = url.search.slice(opening.index + opening[0].length)
      const bracketed = bracketedRegex.exec(rest)

      if (bracketed?.groups) {
        return bracketed.groups.target
      }
    }

    return extractUlp(url, options)
  },
})
