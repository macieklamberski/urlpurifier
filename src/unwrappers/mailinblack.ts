import { decodeBase64Url, isString, parseJson } from 'trousse'
import { createQueryUnwrapper } from '../utils/factories.js'

const decodeKey = (key: string): string | undefined => {
  const target = parseJson<{ url?: unknown }>(decodeBase64Url(key))?.url

  if (isString(target)) {
    return target
  }
}

// Mailinblack Secure Link (mibc-fr-<n>.mailinblack.com/securelink/?url=<origin>&key=<blob>).
// Partners serve the same link from their own hosts, such as mib.numerian.fr and antispam.xefi.fr,
// so the exact path matches on any host, guarded by a `key` that decodes to JSON with an http url.
// The `url` param holds only the target's origin. The full target is the `url` field of `key`,
// a base64url JSON object that also holds the language and a token.
// Opt-in: unwrapping skips the gateway's click-time check of the target.
export const unwrapMailinblack = createQueryUnwrapper({
  anyHost: true,
  lastSegment: 'securelink',
  path: '/securelink/',
  params: 'key',
  decode: decodeKey,
  requireHttp: true,
})
