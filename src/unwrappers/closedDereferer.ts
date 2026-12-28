import { createUnwrapper } from '../utils/factories.js'
import { readQueryTarget } from '../utils/targets.js'

// Referrer-hiding redirects that have shut down (hiderefer.com/?<target>), the target being the
// whole query string, raw or percent-encoded. Their domains now hold a sale page, a parking page,
// another site or a redirect to Google.
export const unwrapClosedDereferer = createUnwrapper({
  hosts: ['anoney.com', 'dereferer.org', 'hiderefer.com', 'lik.cl', 'nullrefer.com'],
  unwrap: (url) => {
    if (url.pathname !== '/') {
      return
    }

    return readQueryTarget(url)
  },
})
