import { createUnwrapper } from '../utils/factories.js'
import { readQueryTarget } from '../utils/targets.js'

// Referrer-hiding redirects that anyone can link through (anon.to/?<target>). The target is the
// whole query string, written unencoded, so a raw one is taken verbatim.
export const unwrapDereferer = createUnwrapper({
  hosts: ['anon.to', 'anonym.es', 'hide.espiv.net', 'hiderefer.com', 'nullrefer.com'],
  unwrap: (url) => {
    if (url.pathname !== '/') {
      return
    }

    return readQueryTarget(url)
  },
})
