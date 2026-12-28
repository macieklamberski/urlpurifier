import { decodeBase64Url } from 'trousse'
import { createQueryUnwrapper } from '../utils/factories.js'

const hosts = [
  'emlblog.com',
  'emlpage.com',
  'emlstart.com',
  'emlway.com',
  'geteml.com',
  'link.emlmind.com',
  'link.posteml.com',
  'link.urait.ru', // A sender's own click domain
  'p11673.email-d.com',
  'redirlnk.com',
  'trk.emlbest.com',
  'ulist-man.com',
  'umail62.com',
  'usndr.com',
  /^(?:www\.)?us\d+\.besteml\.com$/,
  /^(?:www\.)?us\d+-usndr\.com$/,
]

const pathRegex = /^\/(?:ru|ua)\/(?:mail|go2|eu1)_link_tracker$/i

const decodeTarget = (value: string): string | undefined => {
  return decodeBase64Url(value.replaceAll('~', '='))
}

// Unisender email click tracker (usndr.com/ru/mail_link_tracker?hash=<id>&url=<target>, also
// /go2_link_tracker and /eu1_link_tracker).
// Opt-in: unwrapping removes the sender's click count.
export const unwrapUnisender = createQueryUnwrapper({
  shapes: [
    // An unencoded nested tracker repeats `url`, so the first value is a stub and the last one is
    // the target. Some senders encode the target as base64url with `~` as the padding character.
    { hosts, path: pathRegex, params: 'url', index: -1 },
    { hosts, path: pathRegex, params: 'url', index: -1, decode: decodeTarget },
  ],
})
