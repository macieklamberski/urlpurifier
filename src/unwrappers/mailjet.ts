import { decodeBase64Url } from 'trousse'
import { base64UrlCharPattern } from '../constants.js'
import { createUnwrapper } from '../utils/factories.js'
import { checkParamTarget } from '../utils/targets.js'

// A message token, the link's number, a link token and the target, which `aHR0c` opens in base64
// for http.
const pathRegex = new RegExp(
  `^/lnk/${base64UrlCharPattern}+/\\d+/${base64UrlCharPattern}+/(?<target>aHR0c${base64UrlCharPattern}+=*)$`,
  'i',
)

// Mailjet email click tracker (<id>.mjt.lu/lnk/<token>/<n>/<token>/<base64url target>, also on
// <id>.mj.am and a sender's own host).
// Opt-in: unwrapping removes the sender's click count.
export const unwrapMailjet = createUnwrapper({
  anyHost: true,
  unwrap: (url, options) => {
    const encoded = pathRegex.exec(url.pathname)?.groups?.target
    const target = encoded && decodeBase64Url(encoded)

    if (!target) {
      return
    }

    return checkParamTarget(target, options)
  },
})
