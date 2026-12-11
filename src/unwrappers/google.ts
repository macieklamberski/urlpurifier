import { brandEndingPattern, createQueryUnwrapper } from '../utils.js'

// Match google.<TLD> with any optional subdomain. Real corpus traffic carries
// /url? redirects from maps., images., cse., plus., clients[1-9]., toolbarqueries.,
// ditu., posts., not just www.
export const googleHostRegex = new RegExp(
  String.raw`^(?:[a-z0-9-]+\.)*google\.${brandEndingPattern}$`,
)

// Google redirect (google.<TLD>/url?url=<target> or google.<TLD>/url?q=<target>).
export const unwrapGoogle = createQueryUnwrapper({
  brands: 'google',
  match: googleHostRegex,
  path: '/url',
  params: ['url', 'q'],
})
