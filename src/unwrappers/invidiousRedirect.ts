import { getQueryParam, isAnyOf } from 'trousse'
import { createUnwrapper } from '../utils/factories.js'

// The settings page, `/preferences`, is as long as a video id.
const videoPathRegex = /^\/(?!preferences$)[\w-]{11}$/i

// Invidious server chooser (redirect.invidious.io/watch?v=<id>, or /<id>), which names a YouTube
// video by its id alone. The target is the video on YouTube.
export const unwrapInvidiousRedirect = createUnwrapper({
  hosts: 'redirect.invidious.io',
  unwrap: (url) => {
    if (isAnyOf(url.pathname, '/watch') && getQueryParam(url, 'v')) {
      return `https://www.youtube.com/watch${url.search}`
    }

    if (videoPathRegex.test(url.pathname)) {
      return `https://youtu.be${url.pathname}${url.search}`
    }
  },
})
