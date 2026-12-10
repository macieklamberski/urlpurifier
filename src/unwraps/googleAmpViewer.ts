import { decodePercent } from 'trousse'
import { resolvePathTarget } from '../pathTarget.js'
import { createUnwrapper } from '../utils.js'
import { googleTldPattern } from './google.js'

const googleAmpHostRegex = new RegExp(String.raw`^(?:www\.)?google\.${googleTldPattern}$`)
const httpsPathRegex = /^\/amp\/s\/(?<target>.+)$/i
const httpPathRegex = /^\/amp\/(?!s\/)(?<target>.+)$/i

// The target of an AMP viewer path, /amp/s/<host>/<path> for https or /amp/<host>/<path> for
// http, which Google and Yahoo! JAPAN both serve.
export const readAmpViewerTarget = (url: URL): string | undefined => {
  const httpsMatch = httpsPathRegex.exec(url.pathname)
  const match = httpsMatch ?? httpPathRegex.exec(url.pathname)

  if (!match?.groups) {
    return
  }

  // The target's own query can be percent-encoded into the path, as in `%3famp` or `%3Fusqp%3D`.
  const path = decodePercent(match.groups.target)

  return resolvePathTarget(url, path, httpsMatch ? 'https' : 'http')
}

// Google AMP viewer (www.google.<TLD>/amp/s/<host>/<path> for https, or
// /amp/<host>/<path> for http). Distinct from the cdn.ampproject.org cache.
export const unwrapGoogleAmpViewer = createUnwrapper({
  brands: 'google',
  match: googleAmpHostRegex,
  ignoreLinkFragment: true,
  unwrap: readAmpViewerTarget,
})
