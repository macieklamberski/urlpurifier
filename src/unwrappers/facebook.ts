import { createPathUnwrapper, createQueryUnwrapper, createUnwrapper } from '../utils/factories.js'

const legacyPrefixRegex = /^\/l\/[\w-]+[/;]/i

const hosts = [
  'l.facebook.com',
  'lm.facebook.com',
  'facebook.com',
  'upload.facebook.com',
  'm.facebook.com',
  'web.facebook.com',
  'pt-br.facebook.com',
  'free.facebook.com',
  'business.facebook.com',
  '0.facebook.com',
  'l.messenger.com',
  'l.meta.ai',
  'l.workplace.com',
]

const extractLinkPhp = createQueryUnwrapper({
  hosts,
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

// Meta link shim (l.facebook.com/l.php?u=<target>, also lm., www., upload., m., web., pt-br.,
// free., business., 0. and bare facebook.com, l.messenger.com, l.meta.ai and l.workplace.com), on /
// and /lsr.php on l.facebook.com and l.meta.ai, and the legacy /l/<token>/<target> or
// /l/<token>;<target> on www., bare and l.facebook.com, where a target without a scheme gets
// `http://`.
export const unwrapFacebook = createUnwrapper({
  hosts,
  unwrap: (url, options) => {
    return extractLinkPhp(url, options) ?? extractShim(url, options) ?? extractLegacy(url, options)
  },
})
