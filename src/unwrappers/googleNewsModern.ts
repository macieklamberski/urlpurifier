import { decodeBase64UrlBinary } from 'trousse'
import { base64UrlCharPattern } from '../constants.js'
import { createUnwrapper } from '../utils/factories.js'
import { decodePathTarget } from '../utils/targets.js'

const articleIdRegex = new RegExp(
  `^/(?:__i/rss/rd/|rss/)?articles/(?<id>${base64UrlCharPattern}+)$`,
  'i',
)

// Protobuf framing before the destination URL, 0x08 0x13 and the string field's `"` tag, which
// a length byte follows.
const framing = '\x08\x13"'

// A URL runs up to 0xd2 and is the destination when 0x01 follows. One with another end is matched
// too, so the search goes on behind it and reads no byte twice.
// `3[aA]`, since an `i` flag would also fold the `\xd2` framing byte.
// biome-ignore lint/suspicious/noControlCharactersInRegex: Protobuf framing bytes.
const framedUrlRegex = /(?<target>https?(?::|%(?:25)?3[aA])[^\xd2]+)(?<end>\xd2\x01)?/g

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

    const start = decoded.indexOf(framing)

    if (start === -1) {
      return
    }

    for (const { groups } of decoded.slice(start + framing.length + 1).matchAll(framedUrlRegex)) {
      if (groups?.end) {
        return decodePathTarget(groups.target)
      }
    }
  },
})
