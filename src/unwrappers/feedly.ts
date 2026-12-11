import { isAnyOf } from 'trousse'
import { createUnwrapper } from '../utils/factories.js'
import { decodeEncodedScheme, readParamTarget, resolvePathTarget } from '../utils/targets.js'

const feedPathRegex =
  /^\/i\/(?:subscription|discover\/sources\/search)\/feed(?:\/|%2F)(?<target>.+)$/i
const feedFragmentRegex = /^#subscription(?:\/|%2F)feed(?:\/|%2F)(?<target>.+)$/i

const paramPath = '/i/subscription/feed'
const fragmentPaths = ['/', '/index.html', '/home']

// Feedly subscribe links (feedly.com/i/subscription/feed/<feed>, /i/subscription/feed?url=<feed>,
// /i/discover/sources/search/feed/<feed>, /#subscription/feed/<feed> also after /index.html or
// /home, the slash after `feed`, and before it in the fragment, also as %2F).
// Opt-in: unwrapping returns the feed, not the reader's or app's page that adds or plays it.
export const unwrapFeedly = createUnwrapper({
  hosts: ['feedly.com', 'cloud.feedly.com'],
  ignoreLinkFragment: true,
  unwrap: (url, options) => {
    if (isAnyOf(url.pathname, paramPath)) {
      return readParamTarget(url, 'url', options)
    }

    const pathMatch = feedPathRegex.exec(url.pathname)

    // An encoded feed holds its own query and fragment, so the link's are Feedly's own. A raw feed
    // takes both.
    if (pathMatch?.groups) {
      return resolvePathTarget(url, pathMatch.groups.target, undefined, `${url.search}${url.hash}`)
    }

    if (!isAnyOf(url.pathname, fragmentPaths)) {
      return
    }

    // The feed's own query sits inside the fragment, after Feedly's route.
    const fragmentMatch = feedFragmentRegex.exec(url.hash)

    if (!fragmentMatch?.groups) {
      return
    }

    return decodeEncodedScheme(fragmentMatch.groups.target)
  },
})
