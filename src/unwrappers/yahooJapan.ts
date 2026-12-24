import { decodeBase64Url } from 'trousse'
import { base64UrlCharPattern } from '../constants.js'
import { createUnwrapper } from '../utils/factories.js'

const targetRegex = new RegExp(`^RU=(?<encoded>${base64UrlCharPattern}+)(?<suffix>;.*)?$`, 'i')
const siblingRegex = /^R[A-Z]=/i

// The last `RU=` segment that ends the path, or has only `R?=` segments after it up to a `;`. Read
// from the end, since trying each `RU=` from the start rereads the rest of the path.
const findEncodedTarget = (path: string): string | undefined => {
  let isTailValid = true

  for (const segment of path.split('/').reverse()) {
    const groups = targetRegex.exec(segment)?.groups

    if (groups && (groups.suffix || isTailValid)) {
      return groups.encoded
    }

    isTailValid = siblingRegex.test(segment) && (isTailValid || segment.includes(';'))
  }
}

// Yahoo! JAPAN click redirect ({rdsig,ord}.yahoo.co.jp/.../RV=1/RU=<base64url target>/RS=...).
// The target ends the path or comes before /RK=, /RS= or ;_ylt=.
export const unwrapYahooJapan = createUnwrapper({
  hosts: ['rdsig.yahoo.co.jp', 'ord.yahoo.co.jp'],
  unwrap: (url) => {
    const encoded = findEncodedTarget(url.pathname)

    if (!encoded) {
      return
    }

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
