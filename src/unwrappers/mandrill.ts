import { decodeBase64Url, isString, parseJson } from 'trousse'
import { createQueryUnwrapper } from '../utils/factories.js'

const hosts = ['go.mnsvc.com', 'mandrillapp.com']

// The p param is base64url JSON whose own p field is a JSON string holding the target as url.
const decodePayload = (value: string): string | undefined => {
  const payload = parseJson<{ p?: string }>(decodeBase64Url(value))?.p
  const target = parseJson<{ url?: unknown }>(payload)?.url

  if (isString(target)) {
    return target
  }
}

// Mandrill, Mailchimp Transactional, click tracker (mandrillapp.com/track/click.php?url=<target>,
// also /track/click/<account>/<target host>?p=<base64url JSON>), also a sender's custom tracking
// domain such as go.mnsvc.com.
// Opt-in: unwrapping removes the sender's click count.
export const unwrapMandrill = createQueryUnwrapper({
  shapes: [
    { hosts, path: '/track/click.php', params: 'url' },
    { hosts, path: /^\/track\/click\/\d+\/[^/]+$/i, params: 'p', decode: decodePayload },
  ],
})
