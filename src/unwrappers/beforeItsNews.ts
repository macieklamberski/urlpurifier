import { decodeBase64 } from 'trousse'
import { createUnwrapper } from '../utils/factories.js'
import { hasHttpScheme, readQueryTail } from '../utils/targets.js'

const pathRegex = /^\/(?:v3\/)?r2\/?$/i
const carrierRegex = /^\?url=/i

// Before It's News leaving page (beforeitsnews.com/r2/?url=<target>, also under /v3/r2/ and on
// img.beforeitsnews.com). The page forwards to everything after `url=`, so a raw target keeps its
// own `&` params, or to that text decoded when it is base64.
export const unwrapBeforeItsNews = createUnwrapper({
  hosts: ['beforeitsnews.com', 'img.beforeitsnews.com'],
  unwrap: (url, options) => {
    if (!pathRegex.test(url.pathname)) {
      return
    }

    const target = readQueryTail(url, carrierRegex)

    if (!target || hasHttpScheme(target, options)) {
      return target
    }

    return decodeBase64(target) ?? target
  },
})
