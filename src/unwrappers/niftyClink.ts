import { createUnwrapper } from '../utils/factories.js'
import { readQueryTarget } from '../utils/targets.js'

const pathRegex = /^\/r\/.+$/i

// @nifty click counter (clink.nifty.com/r/<site>/<link name>?<target>). The target is the whole
// query string, written unencoded, so a raw one is taken verbatim.
// Opt-in: unwrapping removes the site's count of which links get clicked.
export const unwrapNiftyClink = createUnwrapper({
  hosts: 'clink.nifty.com',
  unwrap: (url) => {
    if (!pathRegex.test(url.pathname)) {
      return
    }

    return readQueryTarget(url)
  },
})
