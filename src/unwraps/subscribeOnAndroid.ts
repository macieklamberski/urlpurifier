import { createPathUnwrapper } from '../pathTarget.js'

// The feed follows the host, so the first segment has to look like a host, or a scheme some
// publishers leave on the feed, raw or percent-encoded. The site's own pages, such as /help/ and
// /favicon.ico, do not.
const feedPrefixRegex =
  /^\/(?=(?:https?:\/*)?[a-z0-9-]+(?:\.[a-z0-9-]+)+(?::\d+)?\/|https?(?:%(?:25)?3a|:%(?:25)?2f))/i

// Subscribe on Android subscribe button (subscribeonandroid.com/<feed>), where the feed drops its
// scheme. The page reads the feed as https.
// Opt-in: unwrapping returns the feed, not the reader's or app's page that adds or plays it.
export const unwrapSubscribeOnAndroid = createPathUnwrapper({
  hosts: 'subscribeonandroid.com',
  prefix: feedPrefixRegex,
})
