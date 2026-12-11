import { isAnyOf } from 'trousse'
import { createUnwrapper } from '../utils/factories.js'
import { readParamTarget } from '../utils/targets.js'

const pathRegex = /^\/pin\/create\/(?:button|link|extension|bookmarklet|scraped)\/?$/i

// Pinterest save button (pinterest.com/pin/create/button/?url=<target>&media=<image>, also /link,
// /extension, /bookmarklet and /scraped, on pinterest.com, www., the two-letter country hosts such
// as fr.pinterest.com and the country domains such as pinterest.co.uk).
// Opt-in: unwrapping returns the shared page, not the form that shares it.
export const unwrapPinterestPin = createUnwrapper({
  brands: 'pinterest',
  ignoreLinkFragment: true,
  unwrap: (url, options) => {
    if (!isAnyOf(url.pathname, pathRegex)) {
      return
    }

    // The `media=` beside it is the image to pin and `description=` is the pin's text.
    return readParamTarget(url, 'url', options)
  },
})
