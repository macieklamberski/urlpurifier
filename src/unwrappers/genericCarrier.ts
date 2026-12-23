import { isAnyOf } from 'trousse'
import { httpTargetRegex } from '../constants.js'
import type { UrlUnwrapperOptions } from '../types.js'
import { createUnwrapper } from '../utils/factories.js'
import { decodeParamValue } from '../utils/params.js'
import { decodeEncodedScheme, hasHttpScheme, isHttpTarget } from '../utils/targets.js'

// A scheme the target itself names, even a damaged one, such as `http//`, `https3A` or `feed:`.
// The repair gives a `//` target a scheme too, and on any host such a target is no url.
const namedSchemeRegex = /^(?:%20|[^\p{L}\p{N}])*[a-z]+(?:\W*(?::|\/\/)|3a)/iu

const carriers = [
  'url',
  'feedurl',
  'moduleurl',
  'feed.url',
  '.url',
  'link',
  'redirect',
  'to',
  'go',
  'goto',
  'out',
]

const isDamagedHttpTarget = (target: string, options: UrlUnwrapperOptions): boolean => {
  return (
    namedSchemeRegex.test(target) && hasHttpScheme(target, options) && isHttpTarget(target, options)
  )
}

// A url in a carrier param, such as `url`, `feedurl` or `goto`, on any host and any path
// (<host>/<path>?url=<target>), the only unwrapper that names no path. The first http url wins,
// read once repaired, so a damaged scheme counts and a missing one does not.
// Opt-in: on an unknown host the url may be an argument to the page, not where it leads.
export const unwrapGenericCarrier = createUnwrapper({
  anyHost: true,
  unwrap: (url, options) => {
    const params = url.search.slice(1).split('&')

    for (const [index, param] of params.entries()) {
      const separator = param.indexOf('=')

      if (separator === -1 || !isAnyOf(param.slice(0, separator), carriers)) {
        continue
      }

      const raw = param.slice(separator + 1)
      let target = decodeEncodedScheme(decodeParamValue(raw))

      const isIntact = httpTargetRegex.test(target)

      if (!isIntact && !isDamagedHttpTarget(target, options)) {
        continue
      }

      // A raw target with a query of its own is not escaped, so every `&` after it is its own.
      const rawSchemeRegex = isIntact ? httpTargetRegex : namedSchemeRegex

      if (rawSchemeRegex.test(raw) && raw.includes('?')) {
        target = decodeParamValue([raw, ...params.slice(index + 1)].join('&'), 'keep')
      }

      return target
    }
  },
})
