import { encodedSchemePattern } from '../constants.js'
import { createPathUnwrapper } from '../utils/factories.js'

const extPrefixRegex = new RegExp(`^/ext/(?=${encodedSchemePattern})`, 'i')

// Overblog outbound link on any blog (<blog>.over-blog.com/ext/<target>). The path answers 404 on
// every blog, so the link works only once unwrapped.
export const unwrapOverblog = createPathUnwrapper({
  subdomains: 'over-blog.com',
  prefix: extPrefixRegex,
})
