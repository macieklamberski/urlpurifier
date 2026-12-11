import { decodeBase64Url, isString, parseJson } from 'trousse'
import { createUnwrapper } from '../utils/factories.js'
import { base64UrlCharPattern } from '../utils/patterns.js'

const redirectPathRegex = new RegExp(
  String.raw`^/redirect/2/(?<payload>${base64UrlCharPattern}+)\.${base64UrlCharPattern}+$`,
  'i',
)

// Substack email click redirect (substack.com/redirect/2/<base64url JSON>.<signature>), the target
// in the JSON's e field.
// Opt-in: unwrapping removes the sender's click count.
export const unwrapSubstack = createUnwrapper({
  hosts: 'substack.com',
  unwrap: (url) => {
    const payload = redirectPathRegex.exec(url.pathname)?.groups?.payload

    if (!payload) {
      return
    }

    const target = parseJson<{ e?: unknown }>(decodeBase64Url(payload))?.e

    if (isString(target)) {
      return target
    }
  },
})
