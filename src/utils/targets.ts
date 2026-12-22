import {
  archiveExtensions,
  audioExtensions,
  type ComposedUrlHooks,
  codeExtensions,
  composeUrlHooks,
  decodePercent,
  documentExtensions,
  feedExtensions,
  flashExtensions,
  fontExtensions,
  imageExtensions,
  installerExtensions,
  isHostname,
  isIpAddress,
  pageExtensions,
  parseResolvedUrl,
  parseUrl,
  type RawUrl,
  type ResolvedUrl,
  subtitleExtensions,
  toRawUrl,
  videoExtensions,
} from 'trousse'
import { controlCharactersRegex, encodedSchemePattern, httpSchemeRegex } from '../constants.js'
import type { PlusReading, TargetDecoder, UrlUnwrapperOptions } from '../types.js'
import { getFragmentValues, getParamValues } from './params.js'

// What a target without a scheme forwards to: https, http or the link's own. Without a scheme
// given, `purifyUrl` gives it https.
export type TargetScheme = 'https' | 'http' | 'inherit'

const encodedSchemeRegex = /^https?(?:%3A|:%2F)/i
const dottedHostRegex = /[^.]\.[^.]/
const schemeRegex = /^(?:https?:|[a-z][a-z\d+.-]*:\/\/)/i
const sitePathRegex = /^\/(?!\/)/
const hostEndRegex = /[/?#]/

// A value already decoded once still holds an encoded scheme (`https%3A%2F%2F`, or `https:%2F%2F`
// with its colon left raw) when the carrier encoded its target twice.
export const decodeEncodedScheme = (value: string): string => {
  if (!encodedSchemeRegex.test(value)) {
    return value
  }

  return decodePercent(value)
}

// The last target a shared read took from a link, so `purifyUrl` repairs it once. A raw query
// slice is text of the link the caller's hooks already repaired, so it is only resolved. A param
// target keeps the repair its read already made.
type ReadTarget = {
  target: string
  repaired?: ResolvedUrl // The repair of a param target, absent for a raw query slice
}

const readTargets = new WeakMap<URL, ReadTarget>()

// A query slice decoded by `decodeEncodedScheme`, recorded as verbatim when it was raw.
const readQuerySlice = (url: URL, slice: string): string => {
  const target = decodeEncodedScheme(slice)

  if (target === slice) {
    readTargets.set(url, { target })
  }

  return target
}

// Whether `target` is the raw query slice a shared query read took from `url`, with or without
// the link's fragment.
export const isVerbatimTarget = (url: URL, target: string): boolean => {
  const read = readTargets.get(url)

  if (!read || read.repaired) {
    return false
  }

  return target === read.target || target === appendLinkFragment(url, read.target)
}

// The repair a shared param read of `url` made of `target`, or undefined when it read another.
export const getReadRepair = (url: URL, target: string): ResolvedUrl | undefined => {
  const read = readTargets.get(url)

  if (read?.target !== target) {
    return
  }

  return read.repaired
}

// The whole query as the target, written unencoded, so a raw one is taken verbatim and an encoded
// one is decoded by `decodeEncodedScheme`.
export const readQueryTarget = (url: URL): string | undefined => {
  const target = url.search.slice(1)

  if (!target) {
    return
  }

  return readQuerySlice(url, target)
}

// The rest of the query after the first match of `carrier`, for a target that comes last and
// unencoded, so its own `&` params and escapes belong to it, decoded by `decodeEncodedScheme`.
export const readQueryTail = (url: URL, carrier: RegExp): string | undefined => {
  const match = carrier.exec(url.search)

  if (!match) {
    return
  }

  return readQuerySlice(url, url.search.slice(match.index + match[0].length))
}

const encodedPathSchemeRegex = /^https?(?:%(?:25)?3A|:%(?:25)?2F)/i
const encodedTargetRegex = /https?(?:%(?:25)?3A|:%(?:25)?2F)/i
const encodedSlashesRegex = /^https?(?:%(?:25)?3A|:)%(?:25)?2F/i
const rawQueryEndRegex = /[&?]/

// A path target whose scheme and slashes are percent-encoded, once or twice, as in
// `https%3A%2F%2F`, `https:%2F%2F` or `https%253A%252F%252F`, so its own query is encoded inside
// it. A target with its colon alone encoded, `https%3A//`, keeps its query raw in the url's own.
export const isEncodedPathTarget = (target: string): boolean => {
  return encodedSlashesRegex.test(target)
}

// A path target whose scheme is percent-encoded, as `isEncodedPathTarget` reads it or with its
// colon alone encoded, decoded. Any other target is returned as written.
export const decodePathTarget = (target: string): string => {
  if (!encodedPathSchemeRegex.test(target)) {
    return target
  }

  return decodeEncodedScheme(decodePercent(target))
}

// The url with its first percent-encoded target decoded, or undefined when it holds none. A target
// in the path with its slashes encoded holds its own query and fragment, so the link's query is
// dropped. One with its colon alone encoded keeps the link's query. A target in the query ends at
// the first raw `&` or `?`, and the rest stays as written. The url parser drops a decoded tab or
// line feed, so a target holding a control character gets no retry.
export const decodeEncodedTarget = (url: URL): URL | undefined => {
  const pathStart = url.pathname.search(encodedTargetRegex)

  if (pathStart !== -1) {
    const target = url.pathname.slice(pathStart)
    const decoded = decodePathTarget(target)
    const search = isEncodedPathTarget(target) ? '' : url.search
    const hash = decoded.includes('#') ? '' : url.hash

    if (controlCharactersRegex.test(decoded)) {
      return
    }

    // biome-ignore lint/plugin/noUrlHookBypass: The caller's hooks already read the link, and only its target decodes.
    return parseUrl(`${url.origin}${url.pathname.slice(0, pathStart)}${decoded}${search}${hash}`)
  }

  const queryStart = url.search.search(encodedTargetRegex)

  if (queryStart === -1) {
    return
  }

  const tail = url.search.slice(queryStart)
  const end = tail.search(rawQueryEndRegex)
  const encoded = end === -1 ? tail : tail.slice(0, end)
  const rest = end === -1 ? '' : tail.slice(end)
  const decoded = `${url.search.slice(0, queryStart)}${decodePathTarget(encoded)}${rest}`
  const hash = decoded.includes('#') ? '' : url.hash

  if (controlCharactersRegex.test(decoded)) {
    return
  }

  // biome-ignore lint/plugin/noUrlHookBypass: The caller's hooks already read the link, and only its target decodes.
  return parseUrl(`${url.origin}${url.pathname}${decoded}${hash}`)
}

// A redirect whose `Location` has no fragment lands on the link's own, so a target without one
// takes the link's. An escaped target's own `%23` fragment wins.
export const appendLinkFragment = (url: URL, target: string): string => {
  if (target.includes('#')) {
    return target
  }

  return `${target}${url.hash}`
}

// Extensions that are also TLDs, such as `example.zip`, stay valid hosts.
const tldExtensions = ['mobi', 'mov', 'zip']

const fileExtensions = new Set(
  [
    ...archiveExtensions,
    ...audioExtensions,
    ...codeExtensions,
    ...documentExtensions,
    ...feedExtensions,
    ...flashExtensions,
    ...fontExtensions,
    ...imageExtensions,
    ...installerExtensions,
    ...pageExtensions,
    ...subtitleExtensions,
    ...videoExtensions,
  ].filter((extension) => !tldExtensions.includes(extension)),
)

// biome-ignore lint/plugin/noComposeUrlHooks: The composition module, for a caller that passes no hooks.
const defaultUrlHooks = composeUrlHooks()
// Keyed on both hooks, so a caller sharing one hook with another still gets its own other one. A
// hook left out is keyed as `defaultHookKey`, since a WeakMap takes no undefined key.
const composedUrlHooks = new WeakMap<object, WeakMap<object, ComposedUrlHooks>>()
const defaultHookKey: Record<string, never> = {}

const getUrlHooks = (options: UrlUnwrapperOptions): ComposedUrlHooks => {
  const { repairUrlFn, resolveUrlFn } = options

  if (!repairUrlFn && !resolveUrlFn) {
    return defaultUrlHooks
  }

  const repairKey = repairUrlFn ?? defaultHookKey
  const resolveKey = resolveUrlFn ?? defaultHookKey
  let byResolveUrlFn = composedUrlHooks.get(repairKey)

  if (!byResolveUrlFn) {
    byResolveUrlFn = new WeakMap()
    composedUrlHooks.set(repairKey, byResolveUrlFn)
  }

  let composed = byResolveUrlFn.get(resolveKey)

  if (!composed) {
    // biome-ignore lint/plugin/noComposeUrlHooks: The composition module, once per pair of hooks the caller passes.
    composed = composeUrlHooks({ repairUrlFn, resolveUrlFn })
    byResolveUrlFn.set(resolveKey, composed)
  }

  return composed
}

// A repair that carries userinfo or keeps a junk host is no target: not a hostname such as
// `,ccam.cc`, no dot between two labels, or a file extension.
const checkTarget = (repaired: ResolvedUrl | undefined): ResolvedUrl | undefined => {
  const parsed = parseResolvedUrl(repaired)

  if (!repaired || !parsed) {
    return
  }

  // A target `https://example.com@example.net/` goes to example.net while reading as example.com.
  if (parsed.username || parsed.password) {
    return
  }

  const { hostname } = parsed

  if (!dottedHostRegex.test(hostname) && !isIpAddress(hostname)) {
    return
  }

  if (!isHostname(hostname)) {
    return
  }

  if (fileExtensions.has(hostname.slice(hostname.lastIndexOf('.') + 1))) {
    return
  }

  return repaired
}

// The url repair, trousse's `repairUrl` then `resolveUrl`, of a target, retried with `https://`
// in front when a target whose host is written dotted but with no scheme fails, as
// `%20www.example.com/ep.mp3` or `www.example.com:/ep.mp3` do. A path target resolves against
// `baseUrl`, the wrapper's site. `repairUrlFn` and `resolveUrlFn` replace trousse's own. A repair
// `checkTarget` refuses is no target. A title written as a dotted host with a colon, such as
// `P.L.Travers:`, still reads as one.
export const repairTarget = (
  target: RawUrl,
  baseUrl?: string,
  options: UrlUnwrapperOptions = {},
): ResolvedUrl | undefined => {
  const hooks = getUrlHooks(options)
  const retryBehindHttps = (): ResolvedUrl | undefined => {
    const host = target.split(hostEndRegex, 1)[0]

    if (schemeRegex.test(target) || !dottedHostRegex.test(host)) {
      return
    }

    const resolved = hooks.repairAndResolveUrl(`https://${target}`)
    const retried = parseResolvedUrl(resolved)

    // A target `05.10.2025:` reads as the IPv4 host 5.10.7.233 behind https.
    if (!retried || isIpAddress(retried.hostname)) {
      return
    }

    return resolved
  }

  // With no base, trousse's repair gives `//host/path` https, where a base gives it the wrapper's.
  const repaired = checkTarget(hooks.repairAndResolveUrl(target) ?? retryBehindHttps())

  // A path target, as an image optimizer's `/media/photo.png`, names a file on the wrapper's site.
  // It goes to the base only when it is no target alone, so `/https://example.com` keeps its host.
  if (repaired || !baseUrl || !sitePathRegex.test(target)) {
    return repaired
  }

  return checkTarget(hooks.repairAndResolveUrl(target, baseUrl))
}

// A target the caller's hooks already repaired, resolved without a second repair and checked as
// `repairTarget` checks it. One that is no target as written, such as a host with no scheme or
// `http://https://host`, goes through `repairTarget`.
export const resolveRepairedTarget = (
  target: string,
  baseUrl?: string,
  options: UrlUnwrapperOptions = {},
): ResolvedUrl | undefined => {
  const resolved = checkTarget(getUrlHooks(options).resolveUrl(target))

  if (!resolved) {
    return repairTarget(toRawUrl(target), baseUrl, options)
  }

  return resolved
}

type ParamTargetOptions = UrlUnwrapperOptions & {
  index?: number // The value of a repeated param to read, such as -1 for the last
  plus?: PlusReading
}

// The url repair, `repairTarget`, of a target read from `url`, recorded for `getReadRepair`.
const repairReadTarget = (
  url: URL,
  target: string,
  options: UrlUnwrapperOptions,
): ResolvedUrl | undefined => {
  const repaired = repairTarget(toRawUrl(target), undefined, options)

  if (repaired) {
    readTargets.set(url, { target, repaired })
  }

  return repaired
}

// A param value of `url` decoded by `decodeEncodedScheme`, kept when the url repair turns it into
// an http url.
const checkParamTarget = (
  url: URL,
  value: string,
  options: UrlUnwrapperOptions,
): string | undefined => {
  const target = decodeEncodedScheme(value)

  if (!repairReadTarget(url, target, options)) {
    return
  }

  return target
}

const toParamTarget = (
  url: URL,
  values: Array<string>,
  options: ParamTargetOptions,
): string | undefined => {
  const value = values.at(options.index ?? 0)

  if (!value) {
    return
  }

  return checkParamTarget(url, value, options)
}

// The target a carrier param holds, read as `getParamValues` reads it and decoded once more when
// encoded twice: the first value, or the one at `index`, such as -1 for the last. A value the url
// repair, `repairTarget`, cannot turn into an http url, such as a relative `/local/page`,
// another scheme or a title without a dot, is no target. `plus` reads a raw `+` as
// `decodeParamValue` does.
export const readParamTarget = (
  url: URL,
  name: string,
  options: ParamTargetOptions,
): string | undefined => {
  return toParamTarget(url, getParamValues(url, name, options.plus), options)
}

// The target a param in the link's fragment holds, such as a share page's `#url=` its script
// reads, read as `readParamTarget` reads a query param.
export const readFragmentParamTarget = (
  url: URL,
  name: string,
  options: ParamTargetOptions,
): string | undefined => {
  return toParamTarget(url, getFragmentValues(url, name, options.plus), options)
}

// Whether the url repair, `repairTarget` with the caller's `repairUrlFn`, turns `target`, read from
// `url`, into an http url, which a module on any host needs to tell its carrier from another
// site's param. The repair is recorded for `getReadRepair`.
export const isHttpTarget = (
  url: URL,
  target: string | undefined,
  options: UrlUnwrapperOptions,
): boolean => {
  if (!target) {
    return false
  }

  return repairReadTarget(url, target, options) !== undefined
}

// The target a carrier param holds encoded, such as in base64: the first value, or the one at
// `index`, decoded by `decode`, and decoded once more when it still holds an encoded scheme. The
// value is read as `getParamValues` reads it with a `+` kept, so a raw `+` of the base64 alphabet
// stays a `+`, where form decoding reads it as a space that `atob` drops. A decoded value the url
// repair cannot use is no target, as in `readParamTarget`.
export const readDecodedParamTarget = (
  url: URL,
  name: string,
  decode: TargetDecoder,
  options: Omit<ParamTargetOptions, 'plus'>,
): string | undefined => {
  const value = getParamValues(url, name, 'keep').at(options.index ?? 0)

  if (!value) {
    return
  }

  const decoded = decode(value)

  if (!decoded) {
    return
  }

  return checkParamTarget(url, decoded, options)
}

const lastSchemeRegex = new RegExp(`^.*${encodedSchemePattern}.`, 'i')

// The `source` group of a path regex whose lazy `.*?` searches for a source scheme after a prefix.
// Matching only up to the last scheme keeps one ahead of every prefix the regex tries, so it never
// rescans the rest of the path per prefix, which is quadratic on a path with no source. The scheme
// is raw, encoded or encoded twice.
export const readPathSource = (path: string, regex: RegExp): string | undefined => {
  const head = lastSchemeRegex.exec(path)?.[0]

  if (!head) {
    return
  }

  const source = regex.exec(head)?.groups?.source

  if (!source) {
    return
  }

  return `${source}${path.slice(head.length)}`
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
// link's own, and otherwise gets https from `purifyUrl`, which cannot repair a host behind junk
// such as `%20`. A service that drops the url's query on forwarding passes an empty `suffix`. The
// link's fragment is the factory's, per `createUnwrapper`.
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
