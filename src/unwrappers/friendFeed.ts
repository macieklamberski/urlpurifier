import { isAnyOf, parseUrl } from 'trousse'
import { createUnwrapper } from '../utils/factories.js'
import { readParamTarget } from '../utils/targets.js'

// FriendFeed share links (friendfeed.com/share?url=<page>, /share?link=, the bookmarklet frame at
// /share/bookmarklet/frame#url=, and the root form /?url=). The `title=` beside them is free text.
// Opt-in: unwrapping returns the shared page, not the form that shares it.
export const unwrapFriendFeed = createUnwrapper({
  hosts: 'friendfeed.com',
  ignoreLinkFragment: true,
  unwrap: (url, options) => {
    if (isAnyOf(url.pathname, '/share')) {
      return readParamTarget(url, 'url', options) ?? readParamTarget(url, 'link', options)
    }

    // The bookmarklet frame's script reads its fragment, which the server never sees.
    if (isAnyOf(url.pathname, '/share/bookmarklet/frame')) {
      const fragment = parseUrl(`?${url.hash.slice(1)}`, url)

      return fragment && readParamTarget(fragment, 'url', options)
    }

    if (url.pathname !== '/') {
      return
    }

    return readParamTarget(url, 'url', options)
  },
})
