import { encodedSchemePattern } from '../constants.js'
import { createPathUnwrapper } from '../utils/factories.js'

const redirectPrefixRegex = new RegExp(`^/r/(?=${encodedSchemePattern}.+$)`, 'i')

// Bridgy Fed redirect for a bridged post or profile (fed.brid.gy/r/<target>, also bsky.brid.gy
// and web.brid.gy). A browser gets a 301 to the target.
export const unwrapBridgyFed = createPathUnwrapper({
  hosts: ['fed.brid.gy', 'bsky.brid.gy', 'web.brid.gy'],
  prefix: redirectPrefixRegex,
})
