import { getQueryParam, isAnyOf } from 'trousse'
import { createUnwrapper } from '../utils/factories.js'
import { readParamTarget } from '../utils/targets.js'

const hosts = 'wpcomwidgets.com'

// WordPress.com widget frame around a player its post filter took out, which serves only a
// "No hotlinking please." page:
// wpcomwidgets.com/?src=<player>
// A frame with a non-empty `flashvars` stays wrapped: the player in `src` reads its file or show
// from them, so `src` alone is less than the target.
// Opt-in: unwrapping swaps the site's frame for the provider's player.
export const unwrapWpcomWidgets = createUnwrapper({
  hosts,
  unwrap: (url, options) => {
    if (!isAnyOf(url.pathname, '/') || getQueryParam(url, 'flashvars')) {
      return
    }

    return readParamTarget(url, 'src', options)
  },
})
