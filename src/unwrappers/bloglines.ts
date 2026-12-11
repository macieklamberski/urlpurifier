import { isAnyOf } from 'trousse'
import { createPathUnwrapper, createUnwrapper } from '../utils/factories.js'
import { encodedSchemePattern } from '../utils/patterns.js'
import { decodePathTarget, isEncodedPathTarget, readParamTarget } from '../utils/targets.js'

const formPathRegex = /^\/sub\/?$/i
const rawFeedPrefixRegex = new RegExp(`^/sub/(?=${encodedSchemePattern})`, 'i')
const encodedFeedPathRegex = /^\/sub\/(?<target>https?%.+)$/i

const hosts = 'bloglines.com'

// A raw feed's query and fragment land in the link's own `search` and `hash`.
const extractRawFeed = createPathUnwrapper({ hosts, prefix: rawFeedPrefixRegex })

// Bloglines subscribe button (www.bloglines.com/sub/<feed>, the feed raw or percent-encoded, also
// www.bloglines.com/sub/?url=<feed>).
// Opt-in: unwrapping returns the feed, not the reader's or app's page that adds or plays it.
export const unwrapBloglines = createUnwrapper({
  hosts,
  ignoreLinkFragment: true, // A raw feed takes it through `extractRawFeed`
  unwrap: (url, options) => {
    if (isAnyOf(url.pathname, formPathRegex)) {
      return readParamTarget(url, 'url', options)
    }

    const match = encodedFeedPathRegex.exec(url.pathname)

    // An encoded feed holds its own query inside the path, so the link's query is Bloglines' own.
    if (match?.groups && isEncodedPathTarget(match.groups.target)) {
      return decodePathTarget(match.groups.target)
    }

    return extractRawFeed(url, options)
  },
})
