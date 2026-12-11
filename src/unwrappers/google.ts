import { createQueryUnwrapper, getBrandHostCheck } from '../utils.js'

// Match google.com or google.<country> with any optional subdomain. Real corpus traffic carries
// /url? redirects from maps., images., cse., plus., clients[1-9]., toolbarqueries.,
// ditu., posts., not just www.
export const googleHostCheck = getBrandHostCheck('google', /^(?:[a-z0-9-]+\.)*$/)

// Google redirect (google.<TLD>/url?url=<target> or google.<TLD>/url?q=<target>).
export const unwrapGoogle = createQueryUnwrapper({
  brands: 'google',
  match: googleHostCheck,
  path: '/url',
  params: ['url', 'q'],
})
