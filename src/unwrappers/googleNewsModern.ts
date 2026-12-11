import { decodeBase64UrlBinary } from 'trousse'
import { createUnwrapper } from '../utils/factories.js'
import { base64UrlCharPattern } from '../utils/patterns.js'
import { decodePathTarget } from '../utils/targets.js'

const articleIdRegex = new RegExp(
  `^/(?:__i/rss/rd/|rss/)?articles/(?<id>${base64UrlCharPattern}+)$`,
  'i',
)
// Protobuf framing around the destination URL: 0x08 0x13 + length-prefixed
// string, terminated by 0xd2 0x01. Control bytes are part of the protocol.
// `3[aA]`, since an `i` flag would also fold the `\xd2` framing byte.
// biome-ignore lint/suspicious/noControlCharactersInRegex: protobuf framing bytes
const protobufFramingRegex = /\x08\x13".+?(?<target>https?(?::|%(?:25)?3[aA])[^\xd2]+)\xd2\x01/

// Google News modern article URLs (news.google.com/articles/<base64>, /rss/articles/<base64>, or
// the RSS redirect /__i/rss/rd/articles/<base64>). The article id is a base64url-encoded protobuf
// containing the destination URL between known framing bytes. Some ids (typically post-2023)
// require a server-side signature exchange and can only be resolved with a network call, those
// return undefined silently.
export const unwrapGoogleNewsModern = createUnwrapper({
  hosts: 'news.google.com',
  unwrap: (url) => {
    const match = articleIdRegex.exec(url.pathname)
    if (!match?.groups) {
      return
    }

    const decoded = decodeBase64UrlBinary(match.groups.id)

    if (!decoded) {
      return
    }

    const target = protobufFramingRegex.exec(decoded)?.groups?.target

    if (target) {
      return decodePathTarget(target)
    }
  },
})
