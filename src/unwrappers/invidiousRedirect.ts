import { getQueryParam } from 'trousse'
import { createUnwrapper } from '../utils/factories.js'

const watchPathRegex = /^\/watch\/?$/i
const videoPathRegex = /^\/[\w-]{11}$/

// Invidious server chooser (redirect.invidious.io/watch?v=<id>, or /<id>), which names a YouTube
// video by its id alone. The target is the video on YouTube.
export const unwrapInvidiousRedirect = createUnwrapper({
  hosts: 'redirect.invidious.io',
  unwrap: (url) => {
    if (watchPathRegex.test(url.pathname) && getQueryParam(url, 'v')) {
      return `https://www.youtube.com/watch${url.search}`
    }

    if (videoPathRegex.test(url.pathname)) {
      return `https://youtu.be${url.pathname}${url.search}`
    }
  },
})
