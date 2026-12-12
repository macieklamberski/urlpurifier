import { encodePathSegment, getQueryParam, isAnyOf } from 'trousse'
import type { UrlUnwrapperOptions } from '../types.js'
import { createUnwrapper } from '../utils/factories.js'
import { readParamTarget } from '../utils/targets.js'

const playerPath = '/res/scraper/embed/'
const tweetPath = '/res/community/twitter_embed/'

const digitsRegex = /^\d+$/

// The frame writes `jwplayer_video_url` into a script tag on the publisher's own host. It names
// the script with or without its scheme, and a path alone would name the publisher's own script.
const readScriptTarget = (url: URL, options: UrlUnwrapperOptions): string | undefined => {
  return readParamTarget(url, 'jwplayer_video_url', options)
}

const readPlayerTarget = (url: URL, options: UrlUnwrapperOptions): string | undefined => {
  if (getQueryParam(url, 'jwplayer_video_url')) {
    return readScriptTarget(url, options)
  }

  return readParamTarget(url, 'video_url', options)
}

const readTweetTarget = (url: URL): string | undefined => {
  const id = getQueryParam(url, 'id')
  const handle = getQueryParam(url, 'screen_name')

  if (!id || !digitsRegex.test(id)) {
    return
  }

  if (!handle) {
    return `https://x.com/i/status/${id}`
  }

  return `https://x.com/${encodePathSegment(handle)}/status/${id}`
}

// RebelMouse embed frames on each publisher's own host: a player
// (<host>/res/scraper/embed/?jwplayer_video_url=<script> or ?video_url=<player>) and a tweet
// (<host>/res/community/twitter_embed/?id=<id>&screen_name=<handle>), unwrapped to the tweet page,
// or to x.com/i/status/<id> when the frame has no handle.
// Opt-in: unwrapping swaps the site's frame for the provider's player or page.
export const unwrapRebelmouse = createUnwrapper({
  anyHost: true,
  lastSegment: ['embed', 'twitter_embed'],
  unwrap: (url, options) => {
    if (isAnyOf(url.pathname, playerPath)) {
      return readPlayerTarget(url, options)
    }

    if (isAnyOf(url.pathname, tweetPath)) {
      return readTweetTarget(url)
    }
  },
})
