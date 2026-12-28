import { createQueryUnwrapper } from '../utils/factories.js'

const scriptPathRegex = /^\/~s\/[^/]*$/i

// FeedBurner script a blog put under a post (feeds.feedburner.com/~s/<feed>?i=<post>). It never
// redirected, and it now answers 404.
export const unwrapFeedburnerScript = createQueryUnwrapper({
  hosts: 'feeds.feedburner.com',
  path: scriptPathRegex,
  params: 'i',
})
