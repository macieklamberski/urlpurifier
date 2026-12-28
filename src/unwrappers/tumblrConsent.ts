import { createQueryUnwrapper } from '../utils/factories.js'

// Tumblr's consent page (tumblr.com/privacy/consent?redirect=<target>), which redirects to
// /privacy/consent/begin with the same query.
export const unwrapTumblrConsent = createQueryUnwrapper({
  hosts: 'tumblr.com',
  path: /^\/privacy\/consent(?:\/begin)?\/?$/i,
  params: 'redirect',
})
