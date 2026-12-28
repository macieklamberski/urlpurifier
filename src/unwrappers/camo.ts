import { decodePercent } from 'trousse'
import { createUnwrapper } from '../utils/factories.js'
import { readParamTarget } from '../utils/targets.js'

const hexByteRegex = /../g
const imagePathRegex = /^\/(?:[0-9a-f]{40}|[0-9a-f]{64})(?:\/(?<source>(?:[0-9a-f]{2})+))?$/i

// Camo image proxy, which signs the source and carries it in hex or in a param
// (camo.githubusercontent.com/<signature>/<hex source>, camo.nodebb.org/<signature>?url=<source>).
// Opt-in: unwrapping swaps the proxied copy for the original image.
export const unwrapCamo = createUnwrapper({
  hosts: [
    'camo.envatousercontent.com',
    'camo.githubusercontent.com',
    'camo.mybb.com',
    'camo.nodebb.org',
    'camo.qiitausercontent.com',
  ],
  ignoreLinkFragment: true,
  unwrap: (url, options) => {
    const match = imagePathRegex.exec(url.pathname)

    if (!match) {
      return
    }

    const source = match.groups?.source

    if (!source) {
      return readParamTarget(url, 'url', options)
    }

    return decodePercent(source.replace(hexByteRegex, '%$&'))
  },
})
