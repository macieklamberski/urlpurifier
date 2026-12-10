import { decodePercent } from 'trousse'
import type { UrlUnwrapper } from './types.js'
import {
  createUnwrapper,
  decodePathTarget,
  httpSchemeRegex,
  isEncodedPathTarget,
  type UnwrapperBaseConfig,
} from './utils.js'

export { decodePathTarget, isEncodedPathTarget }

// What a target without a scheme forwards to: https, http or the link's own. Without a scheme
// given, `purifyUrl` gives it https.
type TargetScheme = 'https' | 'http' | 'inherit'

export type PathUnwrapperConfig = UnwrapperBaseConfig & {
  prefix: RegExp // Anchor with `^`: the target is read from where its match ends
  scheme?: TargetScheme
}

const leadingSlashesRegex = /^\/+/
// An archived scheme never has a dot, so `www.example.com:80/` reads as a host with a port.
const archivedSchemeRegex = /^[a-z][a-z\d+-]*:/i
const ampHttpsPathRegex = /^\/amp\/s\/(?<target>.+)$/i
const ampHttpPathRegex = /^\/amp\/(?!s\/)(?<target>.+)$/i

// A target written in the url's path, as a module's own regex captures it, decoded by
// `decodePathTarget`. A raw target takes the url's own query, since its query lands there. An
// encoded target holds its own query and ends where its encoding ends, so the url's query is the
// wrapper's. A target without an http scheme takes `scheme` when given, `inherit` being the
// link's own, and otherwise gets https from `purifyUrl`, which cannot repair a host behind junk such
// as `%20`. A service that drops the url's query on forwarding passes an empty `suffix`. The link's
// fragment is the factory's, per `createUnwrapper`.
export const resolvePathTarget = (
  url: URL,
  target: string,
  scheme?: TargetScheme,
  suffix = url.search,
): string => {
  const decoded = decodePathTarget(target)
  const resolved = isEncodedPathTarget(target) ? decoded : `${decoded}${suffix}`

  if (!scheme || httpSchemeRegex.test(resolved)) {
    return resolved
  }

  const protocol = scheme === 'inherit' ? url.protocol : `${scheme}:`

  return `${protocol}//${resolved}`
}

// The target that follows a prefix at the start of the path, read by `resolvePathTarget`. Podcast
// analytics prefixes mostly drop the target's scheme and forward to https. A prefix that forwards
// with the link's own scheme passes `inherit`, and one that forwards to http passes `http`.
export const readPathTarget = (
  url: URL,
  prefix: RegExp,
  scheme?: TargetScheme,
  suffix = url.search,
): string | undefined => {
  const match = prefix.exec(url.pathname)

  if (!match) {
    return
  }

  // Some feeds leave an empty segment after the prefix, as in `redirect.mp3//<target>`.
  const target = url.pathname.slice(match[0].length).replace(leadingSlashesRegex, '')

  if (!target) {
    return
  }

  return resolvePathTarget(url, target, scheme, suffix)
}

// A target a Wayback-style replay archived with no scheme, which the replay forwards to its http
// snapshot.
export const addArchivedScheme = (target: string): string => {
  if (archivedSchemeRegex.test(target)) {
    return target
  }

  return `http://${target}`
}

// A snapshot's target, as a replay module's own regex captures it, read by `resolvePathTarget`
// and given http by `addArchivedScheme` when it has no scheme.
export const resolveArchivedTarget = (url: URL, target: string): string => {
  return addArchivedScheme(resolvePathTarget(url, target))
}

// The target of an AMP viewer path, /amp/s/<host>/<path> for https or /amp/<host>/<path> for
// http, which Google and Yahoo! JAPAN both serve.
export const readAmpViewerTarget = (url: URL): string | undefined => {
  const httpsMatch = ampHttpsPathRegex.exec(url.pathname)
  const match = httpsMatch ?? ampHttpPathRegex.exec(url.pathname)

  if (!match?.groups) {
    return
  }

  // The target's own query can be percent-encoded into the path, as in `%3famp` or `%3Fusqp%3D`.
  const path = decodePercent(match.groups.target)

  return resolvePathTarget(url, path, httpsMatch ? 'https' : 'http')
}

// An unwrapper for a target glued into the path behind a prefix, read by `readPathTarget` with
// `scheme`.
export const createPathUnwrapper = (config: PathUnwrapperConfig): UrlUnwrapper => {
  const { prefix, scheme, ...options } = config

  return createUnwrapper({
    ...options,
    unwrap: (url) => {
      return readPathTarget(url, prefix, scheme)
    },
  })
}
