import { createPathUnwrapper } from '../utils/factories.js'

// Campaign and placement ids joined by underscores, then the target with no scheme. The first
// segment of the target must be a host: a dot, no colon.
const redirectPrefixRegex = /^\/rd\/[\d_]+\/(?=[^/:.]*\.[^/:]*(?:\/.*)?$)/i

// Ebuzzing sponsored post click tracker (www.ebuzzing.com/rd/<ids>/<target>, also on its French,
// Italian, Spanish and British domains), which answered 301 to the http target.
// The service is closed, and its hosts have no address.
export const unwrapEbuzzing = createPathUnwrapper({
  hosts: [
    'ebuzzing.com',
    'ebuzzing.fr',
    'social.ebuzzing.fr',
    'ebuzzing.it',
    'ebuzzing.es',
    'ebuzzing.co.uk',
  ],
  prefix: redirectPrefixRegex,
  scheme: 'http',
})
