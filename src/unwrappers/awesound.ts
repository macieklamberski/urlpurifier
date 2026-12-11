import { createPathUnwrapper } from '../utils/factories.js'
import { encodedSchemePattern } from '../utils/patterns.js'

// The segment after click-auid is the show's id, and the target keeps its scheme.
const clickPrefixRegex = new RegExp(`^/click-auid/[^/]+/(?=${encodedSchemePattern})`, 'i')

// Awesound show-notes click counter (awesound.com/click-auid/<show id>/<target>, also on
// click.awesound.com), with the target unencoded in the path. Awesound now answers with a page on
// old.awesound.com instead of forwarding.
// Opt-in: unwrapping removes the site's count of which links get clicked.
export const unwrapAwesound = createPathUnwrapper({
  hosts: ['awesound.com', 'click.awesound.com'],
  prefix: clickPrefixRegex,
})
