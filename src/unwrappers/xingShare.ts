import { isAnyOf, parseUrl } from 'trousse'
import { createUnwrapper } from '../utils/factories.js'
import { getParamValues } from '../utils/params.js'
import { readParamTarget } from '../utils/targets.js'

const sharePathRegex =
  /^\/(?:spi\/shares\/new|social_plugins\/share(?:\/new)?|social\/share\/spi)\/?$/i
const appPathRegex = /^\/app\/user\/?$/i

// XING share (xing.com/spi/shares/new?url=<target>, /social_plugins/share/new,
// /social_plugins/share and /social/share/spi, and the legacy /app/user?op=share&url=, on www. and
// bare xing.com).
// Opt-in: unwrapping returns the shared page, not the form that shares it.
export const unwrapXingShare = createUnwrapper({
  hosts: 'xing.com',
  ignoreLinkFragment: true,
  unwrap: (url, options) => {
    if (isAnyOf(url.pathname, sharePathRegex)) {
      return readParamTarget(url, 'url', options)
    }

    if (!isAnyOf(url.pathname, appPathRegex)) {
      return
    }

    // The legacy app link separates its params with `;` as well as `&`, as XING reads it, and
    // serves other actions than a share on `op=`.
    // biome-ignore lint/plugin/noUrlHookBypass: It reads the link's own query, and readParamTarget its target.
    const query = parseUrl(url.href.replace(url.search, () => url.search.replaceAll(';', '&')))

    if (!query || getParamValues(query, 'op').at(0) !== 'share') {
      return
    }

    return readParamTarget(query, 'url', options)
  },
})
