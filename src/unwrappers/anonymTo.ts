import { createUnwrapper } from '../utils/factories.js'
import { readPathTarget, readQueryTarget } from '../utils/targets.js'

// anonym.to showed its home page for a path target written `http:/` with one slash.
const pathTargetRegex = /^\/(?=https?:\/\/)/

// anonym.to referrer anonymizer (anonym.to/?<target> and anonym.to/<target>). The query target
// is the whole query string, written unencoded, so a raw one is taken verbatim.
// The service is closed, and its host has no address.
export const unwrapAnonymTo = createUnwrapper({
  hosts: 'anonym.to',
  unwrap: (url) => {
    if (url.pathname !== '/') {
      return readPathTarget(url, pathTargetRegex)
    }

    return readQueryTarget(url)
  },
})
