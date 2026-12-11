import { decodeBase64Url } from 'trousse'
import { createQueryUnwrapper } from '../utils/factories.js'
import { hexIdPattern } from '../utils/patterns.js'

const hosts = ['partnerprogramm.otto.de', 'pvn.mediamarkt.de', 'pvn.saturn.de']

const pathRegex = new RegExp(`^/trck/eclick/${hexIdPattern}$`, 'i')

// easy Marketing (easy.M) private affiliate network click on a retailer's tracking host
// (pvn.saturn.de/trck/eclick/<id>?url=<target>, or ?url64fb=<base64 target>).
// Opt-in: unwrapping drops the publisher's commission.
export const unwrapEasyMarketing = createQueryUnwrapper({
  shapes: [
    { hosts, path: pathRegex, params: 'url' },
    { hosts, path: pathRegex, params: 'url64fb', decode: decodeBase64Url },
  ],
})
