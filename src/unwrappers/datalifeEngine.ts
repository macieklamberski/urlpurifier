import { decodeBase64, getQueryParam, isAnyOf } from 'trousse'
import { createUnwrapper } from '../utils/factories.js'
import { isHttpTarget, readDecodedParamTarget } from '../utils/targets.js'

// DataLife Engine leaving redirect (<site host>/engine/go.php?url=<base64>, also routed as
// /index.php?do=go&url=<base64>). Each site runs the CMS on its own host, so the exact path and a
// base64 http `url` are the guard, not the host.
export const unwrapDatalifeEngine = createUnwrapper({
  anyHost: true,
  lastSegment: ['go.php', 'index.php'],
  unwrap: (url, options) => {
    const isEngineGo = isAnyOf(url.pathname, '/engine/go.php')
    const isIndexGo = isAnyOf(url.pathname, '/index.php') && getQueryParam(url, 'do') === 'go'

    if (!isEngineGo && !isIndexGo) {
      return
    }

    const target = readDecodedParamTarget(url, 'url', decodeBase64, options)

    if (isHttpTarget(target, options)) {
      return target
    }
  },
})
