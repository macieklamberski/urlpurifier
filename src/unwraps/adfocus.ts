import { isAnyOf } from 'trousse'
import { createUnwrapper, decodeEncodedScheme } from '../utils.js'

const carrierRegex = /[?&]url=/i

// AdFoc.us ad interstitial (adfoc.us/serve/sitelinks/?id=<user id>&url=<target>), which shows an
// ad page that links on to the target.
// Opt-in: unwrapping drops the publisher's commission. The commission is the link owner's ad
// earnings.
export const unwrapAdfocus = createUnwrapper({
  hosts: 'adfoc.us',
  unwrap: (url) => {
    if (!isAnyOf(url.pathname, '/serve/sitelinks/')) {
      return
    }

    // The target comes last and unencoded, and AdFoc.us links on to the whole raw tail as written,
    // its own `&` params and escapes included. An encoded target is decoded once, though AdFoc.us
    // sends it to its home page, as the other whole-query readers do.
    const match = carrierRegex.exec(url.search)

    if (!match) {
      return
    }

    return decodeEncodedScheme(url.search.slice(match.index + match[0].length))
  },
})
