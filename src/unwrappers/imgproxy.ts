import { decodeBase64Url, decodePercent } from 'trousse'
import { createUnwrapper } from '../utils/factories.js'
import { decodeEncodedScheme } from '../utils/targets.js'

// An option named `watermark`, `wm` or one of their variants, such as `watermark_text`, stops the
// match.
const optionsPattern = '^/[^/]+(?:/(?!watermark|wm)[^/:]+:[^/]*)*/'

const plainSourceRegex = new RegExp(`${optionsPattern}plain/(?<source>[^@]+)(?:@[^/@]*)?$`, 'i')
const encodedSourceRegex = new RegExp(`${optionsPattern}(?<source>[\\w/-]+)(?:\\.\\w+)?$`, 'i')

// Base64 for the `http` a source starts with, which an encrypted `enc/<source>` never does.
const encodedHttp = 'aHR0c'

// imgproxy image server (<host>/<signature>/<option>:<value>/…/<source>), whose source is written
// as `plain/<source>@<extension>`, or in Base64 split by slashes as `<source>.<extension>`.
// A picture with a watermark stays wrapped, since its source lacks the text or image drawn, often
// the photo's credit.
// See: https://docs.imgproxy.net/usage/processing.
// Opt-in: unwrapping swaps the resized or optimized copy for the original image.
export const unwrapImgproxy = createUnwrapper({
  hosts: ['img.atlasobscura.com', 'img.transistorcdn.com', 'r.testifier.nl'],
  ignoreLinkFragment: true,
  unwrap: (url) => {
    const plain = plainSourceRegex.exec(url.pathname)?.groups?.source

    if (plain) {
      return decodeEncodedScheme(decodePercent(plain))
    }

    const encoded = encodedSourceRegex.exec(url.pathname)?.groups?.source

    if (!encoded?.startsWith(encodedHttp)) {
      return
    }

    return decodeBase64Url(encoded.replaceAll('/', ''))
  },
})
