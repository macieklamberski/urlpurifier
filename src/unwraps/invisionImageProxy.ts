import { isHttpUrl } from 'trousse'
import type { UrlUnwrapper } from '../types.js'
import { readParamTarget } from '../utils.js'

const pathRegex = /^(?:\/[^/]+)*\/applications\/core\/interface\/imageproxy\/imageproxy\.php$/i

// Invision Community image proxy
// (<community host>/applications/core/interface/imageproxy/imageproxy.php?img=<source>&key=<hash>),
// also under a folder such as `/forums/`. Each community runs on its own host, so the exact path
// and an http `img` are the guard, not the host. The `key` only lets the community's own proxy
// fetch the source. Not included in defaultUnwrappers: unwrapping swaps the proxied copy for the
// original image, often an http source an https page blocks.
export const unwrapInvisionImageProxy: UrlUnwrapper = (url) => {
  if (!pathRegex.test(url.pathname)) {
    return
  }

  const source = readParamTarget(url, 'img')

  if (!source || !isHttpUrl(source)) {
    return
  }

  return source
}
