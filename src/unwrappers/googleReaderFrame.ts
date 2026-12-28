import { getQueryParam, isAnyOf } from 'trousse'
import { createUnwrapper } from '../utils/factories.js'
import { readParamTarget } from '../utils/targets.js'

// Google Reader's frame around the player of a post, closed with Google Reader
// (reader.googleusercontent.com/reader/embediframe?src=<player>). One with `flashVars` stays
// wrapped: its player reads the video or album from them, so `src` alone is less than the target.
export const unwrapGoogleReaderFrame = createUnwrapper({
  hosts: 'reader.googleusercontent.com',
  unwrap: (url, options) => {
    if (!isAnyOf(url.pathname, '/reader/embediframe') || getQueryParam(url, 'flashvars')) {
      return
    }

    return readParamTarget(url, 'src', options)
  },
})
