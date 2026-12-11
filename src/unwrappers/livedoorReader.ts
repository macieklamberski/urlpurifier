import { isAnyOf } from 'trousse'
import { createPathUnwrapper, createUnwrapper } from '../utils/factories.js'
import { readParamTarget } from '../utils/targets.js'

const hosts = 'reader.livedoor.com'

const feedPrefixRegex = /^\/subscribe\/(?=https?:)/i

const extractRawFeed = createPathUnwrapper({
  hosts,
  prefix: feedPrefixRegex,
})

// Livedoor Reader subscribe link (reader.livedoor.com/subscribe/?url=<feed> and
// reader.livedoor.com/subscribe/<feed>).
// Opt-in: unwrapping returns the feed, not the reader's or app's page that adds or plays it.
export const unwrapLivedoorReader = createUnwrapper({
  hosts,
  ignoreLinkFragment: true, // A raw feed takes it through `extractRawFeed`
  unwrap: (url, options) => {
    if (isAnyOf(url.pathname, '/subscribe/')) {
      return readParamTarget(url, 'url', options)
    }

    return extractRawFeed(url, options)
  },
})
