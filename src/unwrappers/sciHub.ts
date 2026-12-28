import { createUnwrapper } from '../utils/factories.js'
import { readPathTarget } from '../utils/targets.js'

const prefixRegex = /^\/(?=https?(?::|%3A))/i
const doiPathRegex = /^\/10\.\d{4,9}\/./

// Sci-Hub on its past and present domains (<host>/<target> or <host>/<doi>). A bare DOI becomes its
// doi.org address.
// Opt-in: unwrapping returns the publisher's page, not the copy.
export const unwrapSciHub = createUnwrapper({
  hosts: ['sci-hub.cc', 'sci-hub.do', 'sci-hub.ru', 'sci-hub.se', 'sci-hub.st', 'sci-hub.tw'],
  unwrap: (url, options) => {
    if (doiPathRegex.test(url.pathname)) {
      return `https://doi.org${url.pathname}`
    }

    return readPathTarget(url, prefixRegex, options)
  },
})
