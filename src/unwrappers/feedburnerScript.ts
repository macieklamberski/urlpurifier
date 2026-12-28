import { createQueryUnwrapper } from '../utils/factories.js'

const scriptPathRegex = /^\/(?:~|%7E)s(?:\.\w+)?\/.*$/i

// FeedBurner script a blog put under a post (feeds.feedburner.com/~s/<feed>?i=<post>, also
// /~s.typepad/ and on feeds2.feedburner.com and feedproxy.google.com). It never redirected, and it
// now answers 404.
export const unwrapFeedburnerScript = createQueryUnwrapper({
  hosts: ['feeds.feedburner.com', 'feeds2.feedburner.com', 'feedproxy.google.com'],
  path: scriptPathRegex,
  params: 'i',
})
