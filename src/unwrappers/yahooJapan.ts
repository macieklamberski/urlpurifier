import { decodeBase64Url } from 'trousse'
import { base64UrlCharPattern } from '../constants.js'
import { createUnwrapper } from '../utils/factories.js'

const targetRegex = new RegExp(
  `^/RU=(?<encoded>${base64UrlCharPattern}+)(?:/R[A-Z]=[^/]*)*(?:;.*)?$`,
  'i',
)

// Yahoo! JAPAN click redirect (rdsig.yahoo.co.jp/.../RV=1/RU=<base64url target>/RS=...). The
// target ends the path or comes before /RK=, /RS= or ;_ylt=.
export const unwrapYahooJapan = createUnwrapper({
  hosts: 'rdsig.yahoo.co.jp',
  unwrap: (url) => {
    // Read from the last `/RU=`, since trying each one rereads the rest of the path.
    const start = url.pathname.toLowerCase().lastIndexOf('/ru=')
    const match = targetRegex.exec(url.pathname.slice(start))

    if (!match?.groups?.encoded) {
      return
    }

    const encoded = match.groups.encoded
    let end = encoded.length

    // Yahoo! JAPAN pads the base64url target with `-` in place of `=`. A loop, since `/-+$/`
    // rescans the run from every `-` and takes quadratic time on a long one.
    while (end > 0 && encoded[end - 1] === '-') {
      end -= 1
    }

    const target = decodeBase64Url(encoded.slice(0, end))

    // RV=2 links end the target with a NUL byte.
    if (target?.endsWith('\0')) {
      return target.slice(0, -1)
    }

    return target
  },
})
