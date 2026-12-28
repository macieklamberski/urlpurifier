import { createUnwrapper } from '../utils/factories.js'
import { readQueryTarget } from '../utils/targets.js'

const pathRegex = /^\/r\/.+$/i

// @nifty link redirect (clink.nifty.com/r/<site>/<link name>?<target>). The target is the whole
// query string, written unencoded, so a raw one is taken verbatim. The host answers 403 to these
// links, so they no longer forward.
export const unwrapNiftyClink = createUnwrapper({
  hosts: 'clink.nifty.com',
  unwrap: (url) => {
    if (!pathRegex.test(url.pathname)) {
      return
    }

    return readQueryTarget(url)
  },
})
