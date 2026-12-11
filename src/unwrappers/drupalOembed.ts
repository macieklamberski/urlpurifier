import { getQueryParam } from 'trousse'
import { createUnwrapper } from '../utils/factories.js'
import { isHttpTarget, readParamTarget } from '../utils/targets.js'

const pathRegex = /^(?:\/[^/]+)*\/media\/oembed$/i

// Drupal media oEmbed frame on the site's own domain, below a language or subsite prefix too
// (<host>/media/oembed?url=<page>&max_width=<n>&max_height=<n>&hash=<hmac>).
// On any host, a `hash` param and an http `url` tell Drupal's frame from another site's
// /media/oembed path. Drupal reads the last `url`.
// Opt-in: unwrapping swaps the site's frame for the provider's page.
export const unwrapDrupalOembed = createUnwrapper({
  anyHost: true,
  lastSegment: 'oembed',
  unwrap: (url, options) => {
    if (!pathRegex.test(url.pathname)) {
      return
    }

    const hash = getQueryParam(url, 'hash')

    if (!hash) {
      return
    }

    const target = readParamTarget(url, 'url', { ...options, index: -1 })

    if (!isHttpTarget(target, options)) {
      return
    }

    return target
  },
})
