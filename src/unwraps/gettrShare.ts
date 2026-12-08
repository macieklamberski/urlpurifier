import { createUnwrapper, readParamTarget } from '../utils.js'

const pathRegex = /^\/share\/?$/i

// GETTR share form (gettr.com/share?url=<page>, also /share/).
// Opt-in: unwrapping returns the shared page, not the composer that posts it.
export const unwrapGettrShare = createUnwrapper({
  hosts: 'gettr.com',
  ignoreLinkFragment: true,
  unwrap: (url) => {
    if (!pathRegex.test(url.pathname)) {
      return
    }

    // The `text=` beside it is the post's message, even when it holds only a url.
    return readParamTarget(url, 'url')
  },
})
