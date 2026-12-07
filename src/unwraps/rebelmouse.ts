import { encodePathSegment, getQueryParam, isAnyOf, isHostOf, isHttpUrl, parseUrl } from 'trousse'
import { createUnwrapper, readParamTarget } from '../utils.js'

const playerPath = '/res/scraper/embed/'
const tweetPath = '/res/community/twitter_embed/'
const scriptHosts = ['cdn.jwplayer.com', 'content.jwplatform.com'] // JW Player

const digitsRegex = /^\d+$/

// The frame writes `jwplayer_video_url` into a script tag on the publisher's own host, so only a
// JW Player script is let through. It names the script with or without its scheme.
const readScriptTarget = (url: URL): string | undefined => {
  const target = readParamTarget(url, 'jwplayer_video_url')
  const script = parseUrl(target, url)

  if (!target || !script || !isHostOf(script, scriptHosts)) {
    return
  }

  return target
}

const readPlayerTarget = (url: URL): string | undefined => {
  if (getQueryParam(url, 'jwplayer_video_url')) {
    return readScriptTarget(url)
  }

  const target = readParamTarget(url, 'video_url')

  if (!target || !isHttpUrl(target)) {
    return
  }

  return target
}

const readTweetTarget = (url: URL): string | undefined => {
  const id = getQueryParam(url, 'id')
  const handle = getQueryParam(url, 'screen_name')

  if (!id || !handle || !digitsRegex.test(id)) {
    return
  }

  return `https://x.com/${encodePathSegment(handle)}/status/${id}`
}

// RebelMouse embed frames on each publisher's own host: a player
// (<host>/res/scraper/embed/?jwplayer_video_url=<script> or ?video_url=<player>) and a tweet
// (<host>/res/community/twitter_embed/?id=<id>&screen_name=<handle>), unwrapped to the tweet page.
// Opt-in: unwrapping swaps the site's frame for the provider's player or page.
export const unwrapRebelmouse = createUnwrapper({
  anyHost: true,
  lastSegment: ['embed', 'twitter_embed'],
  unwrap: (url) => {
    if (isAnyOf(url.pathname, playerPath)) {
      return readPlayerTarget(url)
    }

    if (isAnyOf(url.pathname, tweetPath)) {
      return readTweetTarget(url)
    }
  },
})
