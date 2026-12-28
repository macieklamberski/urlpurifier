import { isAnyOf } from 'trousse'
import { createUnwrapper } from '../utils/factories.js'
import { readQueryTarget } from '../utils/targets.js'

// Taringa outbound link redirect (links.itaringa.net/go?<target>). The target is the whole query
// string, written unencoded, so a raw one is taken verbatim. The domain is for sale.
export const unwrapTaringa = createUnwrapper({
  hosts: 'links.itaringa.net',
  unwrap: (url) => {
    if (!isAnyOf(url.pathname, '/go')) {
      return
    }

    return readQueryTarget(url)
  },
})
