import { createPathUnwrapper, createQueryUnwrapper, createUnwrapper } from '../utils/factories.js'

const legacyPrefixRegex = /^\/l\/[\w-]+[/;]/i

const domains = ['facebook.com', 'l.messenger.com', 'l.meta.ai', 'l.workplace.com']

const extractLinkPhp = createQueryUnwrapper({
  domains,
  path: '/l.php',
  params: ['u'],
})

const extractShim = createQueryUnwrapper({
  hosts: ['l.facebook.com', 'l.meta.ai'],
  path: ['/', '/lsr.php'],
  params: ['u'],
})

// A target with its scheme kept is percent-encoded once, twice or half-encoded as `https%3A//`.
// Facebook's leaving page and its 302 into l.php both gave a target without a scheme `http://`.
const extractLegacy = createPathUnwrapper({
  hosts: ['facebook.com', 'l.facebook.com'],
  prefix: legacyPrefixRegex,
  scheme: 'http',
})

// Meta link shim (l.facebook.com/l.php?u=<target>, on every facebook.com host, l.messenger.com,
// l.meta.ai and l.workplace.com), on / and /lsr.php on l.facebook.com and l.meta.ai, and the legacy
// /l/<token>/<target> or /l/<token>;<target> on www., bare and l.facebook.com, where a target
// without a scheme gets `http://`.
export const unwrapFacebook = createUnwrapper({
  domains,
  unwrap: (url, options) => {
    return extractLinkPhp(url, options) ?? extractShim(url, options) ?? extractLegacy(url, options)
  },
})
