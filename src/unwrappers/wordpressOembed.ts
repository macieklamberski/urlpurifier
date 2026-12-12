import { getQueryParam, isAnyOf } from 'trousse'
import { createUnwrapper } from '../utils/factories.js'
import { isHttpTarget, readParamTarget } from '../utils/targets.js'

const prettyPathRegex = /^(?:\/[^/]+)*\/wp-json\/oembed\/1\.0\/embed$/i
const restRoutePathRegex = /^(?:\/[^/]+)*\/(?:index\.php)?$/i

// WordPress oEmbed API on any host, below a subfolder install too, reading the last `url`
// (<host>/wp-json/oembed/1.0/embed?url=<page>, <host>/?rest_route=/oembed/1.0/embed&url=<page>).
// Opt-in: unwrapping swaps the data about a page for the page.
export const unwrapWordpressOembed = createUnwrapper({
  anyHost: true,
  unwrap: (url, options) => {
    const isPrettyRoute = prettyPathRegex.test(url.pathname)
    const isRestRoute =
      restRoutePathRegex.test(url.pathname) &&
      isAnyOf(getQueryParam(url, 'rest_route'), '/oembed/1.0/embed')

    if (!isPrettyRoute && !isRestRoute) {
      return
    }

    const target = readParamTarget(url, 'url', { ...options, index: -1 })

    if (!isHttpTarget(target, options)) {
      return
    }

    return target
  },
})
