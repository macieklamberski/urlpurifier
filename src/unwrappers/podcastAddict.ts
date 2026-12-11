import type { UrlUnwrapper } from '../types.js'
import { createUnwrapper } from '../utils/factories.js'
import { encodedSchemePattern } from '../utils/patterns.js'
import { readPathTarget } from '../utils/targets.js'

const feedPrefixRegex = /^\/feed\//i
const encodedFeedPathRegex = new RegExp(`^/feed/${encodedSchemePattern}%(?:25)?2f`, 'i')

const hosts = 'podcastaddict.com'

const readFeed: UrlUnwrapper = (url) => {
  return readPathTarget(url, feedPrefixRegex)
}

// A raw feed's fragment lands in the link's own `hash`.
const extractRawFeed = createUnwrapper({ hosts, unwrap: readFeed })

// Podcast Addict subscribe link (podcastaddict.com/feed/<feed>), the feed percent-encoded or raw.
// Its ?id=<episode>&podcastId=<id> and /episode/<episode> links carry an episode, not a feed.
// Opt-in: unwrapping returns the feed, not the reader's or app's page that adds or plays it.
export const unwrapPodcastAddict = createUnwrapper({
  hosts,
  ignoreLinkFragment: true, // A raw feed takes it through `extractRawFeed`
  unwrap: (url, options) => {
    // An encoded feed holds its own query and fragment, so the link's are Podcast Addict's own.
    if (encodedFeedPathRegex.test(url.pathname)) {
      return readFeed(url, options)
    }

    return extractRawFeed(url, options)
  },
})
