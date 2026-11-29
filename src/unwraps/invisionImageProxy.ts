import { isHttpUrl } from 'trousse'
import { createUnwrapper, readParamTarget } from '../utils.js'

const pathRegex = /^(?:\/[^/]+)*\/applications\/core\/interface\/imageproxy\/imageproxy\.php$/i

// Invision Community image proxy
// (<community host>/applications/core/interface/imageproxy/imageproxy.php?img=<source>&key=<hash>),
// also under a folder such as `/forums/`. Each community runs on its own host, so the exact path
// and an http `img` are the guard, not the host. The `key` only lets the community's own proxy
// fetch the source.
// Opt-in: unwrapping swaps the resized or optimized copy for the original image.
export const unwrapInvisionImageProxy = createUnwrapper({
  anyHost: true,
  lastSegment: 'imageproxy.php',
  ignoreLinkFragment: true,
  unwrap: (url) => {
    if (!pathRegex.test(url.pathname)) {
      return
    }

    const source = readParamTarget(url, 'img')

    if (!source || !isHttpUrl(source)) {
      return
    }

    return source
  },
})
