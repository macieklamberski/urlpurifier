import {
  archiveExtensions,
  audioExtensions,
  codeExtensions,
  decodeFormPart,
  decodePercent,
  documentExtensions,
  feedExtensions,
  flashExtensions,
  fontExtensions,
  getQueryParamValues,
  getRegistrableDomain,
  imageExtensions,
  installerExtensions,
  isAnyOf,
  isBrandDomainOf,
  isFunction,
  isHostname,
  isHostOf,
  isHostOrSubdomainOf,
  isHttpUrl,
  isIpAddress,
  isPresent,
  isRegion,
  isString,
  isSubdomainOf,
  type Pattern,
  pageExtensions,
  parseUrl,
  repairUrl,
  resolveUrl,
  stripWww,
  subtitleExtensions,
  videoExtensions,
} from 'trousse'
import type { UrlUnwrapper } from './types.js'

type HostList = Pattern | ReadonlyArray<Pattern>

// `hosts` matches a host exactly, or by regex, and a plain host also matches its `www.` or bare
// form. `domains` also matches every subdomain, and `subdomains` matches only the subdomains, never
// the domain itself. `brands` matches a brand on any tld, as `getBrandLabels` reads it, and with
// any of the other three also those. `anyHost` matches every host, for a path shape senders run on
// their own domains, and skips the host index.
export type UnwrapperHosts =
  | {
      hosts: HostList
      domains?: never
      subdomains?: never
      brands?: never
      anyHost?: never
      lastSegment?: never
    }
  | {
      domains: HostList
      hosts?: never
      subdomains?: never
      brands?: never
      anyHost?: never
      lastSegment?: never
    }
  | {
      subdomains: HostList
      hosts?: never
      domains?: never
      brands?: never
      anyHost?: never
      lastSegment?: never
    }
  | {
      brands: string | ReadonlyArray<string>
      hosts?: HostList
      domains?: HostList
      subdomains?: HostList
      anyHost?: never
      lastSegment?: never
    }
  | {
      anyHost: true
      lastSegment?: string | ReadonlyArray<string> // Each one a matching path can end in
      hosts?: never
      domains?: never
      subdomains?: never
      brands?: never
    }

// A host entry a function decides, given the host in lowercase without its trailing dot.
export type HostCheck = (host: string) => boolean

export type HostMatch = RegExp | HostCheck

export type UnwrapperBaseConfig = UnwrapperHosts & {
  match?: HostMatch | ReadonlyArray<HostMatch> // Narrows the hosts above to those any entry takes
  foldWww?: false // A host and its `www.` form are different services, so `hosts` match as listed
  ignoreLinkFragment?: boolean // The link opens a page or an image, or the page reads the fragment
  targets?: { encoded?: boolean } // Retries with the url's first encoded target decoded
}

export type UnwrapperConfig = UnwrapperBaseConfig & {
  unwrap: UrlUnwrapper
}

// `decode` reads the raw value with its `+` kept, so `plus` is read only without it.
export type QueryUnwrapperConfig = UnwrapperBaseConfig &
  (
    | { decode: TargetDecoder; plus?: never } // The carrier holds the target encoded, as in base64
    | { plus?: PlusReading; decode?: never } // How the service reads a raw `+` in the target
  ) & {
    path?: string | RegExp | ReadonlyArray<string>
    params: string | ReadonlyArray<string>
    index?: number // The value of a repeated param to read, such as -1 for the last
    requireHttp?: boolean // A value counts only when it parses as an http url, before any repair
  }

type OmitEach<Type, Key extends PropertyKey> = Type extends unknown ? Omit<Type, Key> : never

// One host, path and param entry of `shapes`, whose link fragment the whole unwrapper decides.
export type QueryShape = OmitEach<QueryUnwrapperConfig, 'ignoreLinkFragment' | 'targets'>

export type QueryShapesConfig = {
  shapes: ReadonlyArray<QueryShape>
  ignoreLinkFragment?: boolean // The link opens a page or an image, or the page reads the fragment
}

export type CreateQueryUnwrapper = {
  (config: QueryShapesConfig): UrlUnwrapper
  (config: QueryUnwrapperConfig): UrlUnwrapper
}

// A regex source a module joins into its own regex with `new RegExp`: an http scheme with its
// colon raw or percent-encoded once or twice.
export const encodedSchemePattern = 'https?(?::|%(?:25)?3a)'

// A regex source a module joins into its own regex with `new RegExp`: one character of a base64url
// token.
export const base64UrlCharPattern = String.raw`[\w-]`

// A regex source a module joins into its own regex with `new RegExp`: a 32-digit hex id, such as an
// MD5 hash.
export const hexIdPattern = '[0-9a-f]{32}'

// A regex source a module joins into its own regex with `new RegExp`: a uuid, 36 hex digits and
// hyphens in any order.
export const uuidPattern = '[0-9a-f-]{36}'

export const httpSchemeRegex = /^https?:/i
export const controlCharactersRegex = /[\p{Cc}\u2028\u2029]/u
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

// The whole query as the target, written unencoded, so a raw one is taken verbatim and an encoded
// one is decoded by `decodeEncodedScheme`.
export const readQueryTarget = (url: URL): string | undefined => {
  const target = url.search.slice(1)

  if (!target) {
    return
  }

  return decodeEncodedScheme(target)
}

// The rest of the query after the first match of `carrier`, for a target that comes last and
// unencoded, so its own `&` params and escapes belong to it, decoded by `decodeEncodedScheme`.
export const readQueryTail = (url: URL, carrier: RegExp): string | undefined => {
  const match = carrier.exec(url.search)

  if (!match) {
    return
  }

  return decodeEncodedScheme(url.search.slice(match.index + match[0].length))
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
const decodeEncodedTarget = (url: URL): URL | undefined => {
  const pathStart = url.pathname.search(encodedTargetRegex)

  if (pathStart !== -1) {
    const target = url.pathname.slice(pathStart)
    const decoded = decodePathTarget(target)
    const search = isEncodedPathTarget(target) ? '' : url.search
    const hash = decoded.includes('#') ? '' : url.hash

    if (controlCharactersRegex.test(decoded)) {
      return
    }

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

  return parseUrl(`${url.origin}${url.pathname}${decoded}${hash}`)
}

const unencodedTargetRegex = /^(?:https?:\/|\/\/|[\p{L}\p{N}-]+(?:\.[\p{L}\p{N}-]+)+(?::\d+)?\/)/iu

// A raw `+` read as a space, or kept as a `+`, where a service reads it one way whatever the value.
export type PlusReading = 'space' | 'keep'

// A raw query param value decoded as `URLSearchParams` does, except that a malformed escape stays
// as written, and a `+` stays in an unencoded target, as in `wgtarget=https://example.com/a+b/`,
// which `URLSearchParams` reads as a space. Form encoding escapes `/`, so a target whose scheme,
// `//` or host is followed by a raw `/` was not form-encoded. `plus` overrides that guess.
export const decodeParamValue = (raw: string, plus?: PlusReading): string => {
  const isSpace = plus ? plus === 'space' : !unencodedTargetRegex.test(raw)

  if (isSpace) {
    return decodeFormPart(raw)
  }

  return decodePercent(raw)
}

// Every value of a query param, in order, its name in any case, decoded by `decodeParamValue`.
export const getParamValues = (url: URL, name: string, plus?: PlusReading): Array<string> => {
  const raws = getQueryParamValues(url, name, { decodeValues: false, preserveEmptyValues: true })

  return raws.map((raw) => decodeParamValue(raw, plus))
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

// The url repair, trousse's `repairUrl` then `resolveUrl`, of a target, retried with `https://`
// in front when a target whose host is written dotted but with no scheme fails, as
// `%20www.example.com/ep.mp3` or `www.example.com:/ep.mp3` do. A path target resolves against
// `base`, the wrapper's site. A repair that carries userinfo or keeps a junk host is no target:
// not a hostname such as `,ccam.cc`, no dot between two labels, or a file extension. A title
// written as a dotted host with a colon, such as `P.L.Travers:`, still reads as one.
export const repairTarget = (target: string, base?: string): string | undefined => {
  const retryBehindHttps = (): string | undefined => {
    const host = target.split(hostEndRegex, 1)[0]

    if (schemeRegex.test(target) || !dottedHostRegex.test(host)) {
      return
    }

    const retried = parseUrl(resolveUrl(repairUrl(`https://${target}`)))

    // A target `05.10.2025:` reads as the IPv4 host 5.10.7.233 behind https.
    if (!retried || isIpAddress(retried.hostname)) {
      return
    }

    return retried.href
  }

  const checkTarget = (repaired: string | undefined): string | undefined => {
    const parsed = parseUrl(repaired)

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

  const repaired = checkTarget(resolveUrl(repairUrl(target)) ?? retryBehindHttps())

  // A path target, as an image optimizer's `/media/photo.png`, names a file on the wrapper's site.
  // It goes to the base only when it is no target alone, so `/https://example.com` keeps its host.
  if (repaired || !base || !sitePathRegex.test(target)) {
    return repaired
  }

  return checkTarget(resolveUrl(repairUrl(target, base), base))
}

type ParamTargetOptions = {
  index?: number // The value of a repeated param to read, such as -1 for the last
  plus?: PlusReading
}

// The target a carrier param holds, read as `getParamValues` reads it and decoded once more when
// encoded twice: the first value, or the one at `index`, such as -1 for the last. A value the url
// repair, `repairTarget`, cannot turn into an http url, such as a relative `/local/page`,
// another scheme or a title without a dot, is no target. `plus` reads a raw `+` as
// `decodeParamValue` does.
export const readParamTarget = (
  url: URL,
  name: string,
  options: ParamTargetOptions = {},
): string | undefined => {
  const value = getParamValues(url, name, options.plus).at(options.index ?? 0)

  if (!value) {
    return
  }

  const target = decodeEncodedScheme(value)

  if (!repairTarget(target)) {
    return
  }

  return target
}

export type TargetDecoder = (value: string) => string | undefined

// The target a carrier param holds encoded, such as in base64: the first value, or the one at
// `index`, decoded by `decode`, and decoded once more when it still holds an encoded scheme. The
// value is read as `getParamValues` reads it with a `+` kept, so a raw `+` of the base64 alphabet
// stays a `+`, where form decoding reads it as a space that `atob` drops. A decoded value the url
// repair cannot use is no target, as in `readParamTarget`.
export const readDecodedParamTarget = (
  url: URL,
  name: string,
  decode: TargetDecoder,
  options: Pick<ParamTargetOptions, 'index'> = {},
): string | undefined => {
  const value = getParamValues(url, name, 'keep').at(options.index ?? 0)

  if (!value) {
    return
  }

  const decoded = decode(value)

  if (!decoded) {
    return
  }

  const target = decodeEncodedScheme(decoded)

  if (!repairTarget(target)) {
    return
  }

  return target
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

// A hostname in lowercase without its trailing dot, as `isHostOf` compares it: `example.com.` names
// the same host as `example.com`.
export const normalizeHost = (hostname: string): string => {
  const host = hostname.toLowerCase()

  return host.endsWith('.') ? host.slice(0, -1) : host
}

// Whether any entry of `match` takes the url's host: a regex as `isHostOf` reads it, a host check
// on the host as `normalizeHost` gives it.
const isMatchedHost = (url: URL, match: HostMatch | ReadonlyArray<HostMatch>): boolean => {
  const entries = isFunction(match) || match instanceof RegExp ? [match] : match

  return entries.some((entry) =>
    isFunction(entry) ? entry(normalizeHost(url.hostname)) : isHostOf(url, entry),
  )
}

// The hostnames a factory unwrapper can match, read by `applyUnwrappers` to skip it on any other
// host. A domain whose subdomains match registers as `.domain`, a brand as `brand.*`. Only
// lowercase ascii hosts register, and a folded host is lowercased: the index compares them as
// written, where `isHostOf` also folds case and punycode.
export const unwrapperHosts = new WeakMap<UrlUnwrapper, Array<string>>()

// The last path segments an `anyHost` unwrapper can match, lowercased, read by `applyUnwrappers` to
// skip it on any other path.
export const unwrapperSegments = new WeakMap<UrlUnwrapper, Array<string>>()

// The last segment of `pathname` in lowercase, with one trailing slash ignored, so `/a/go.php` and
// `/a/go.php/` both give `go.php`, and `/` gives an empty segment.
export const getLastSegment = (pathname: string): string => {
  const end = pathname.length > 1 && pathname.endsWith('/') ? pathname.length - 1 : pathname.length

  return pathname.slice(pathname.lastIndexOf('/', end - 1) + 1, end).toLowerCase()
}

const plainHostRegex = /^[a-z0-9-]+(?:\.[a-z0-9-]+)+$/
const plainLabelRegex = /^[a-z0-9-]+$/

// A host and its `www.` form, bare first.
export const getWwwPair = (host: string): Array<string> => {
  const bare = stripWww(host.toLowerCase())

  return [bare, `www.${bare}`]
}

// `hosts` with each plain host's `www.` or bare form beside it, so either spelling matches and
// registers. A regex is kept as written.
export const foldWwwHosts = (hosts: HostList): Array<Pattern> => {
  const list = isString(hosts) || hosts instanceof RegExp ? [hosts] : hosts
  const folded = new Set<Pattern>()

  for (const host of list) {
    if (!isString(host)) {
      folded.add(host)
      continue
    }

    for (const form of getWwwPair(host)) {
      folded.add(form)
    }
  }

  return [...folded]
}

// Whether `url` sits on `hosts` as `createUnwrapper` matches them, a plain host with its `www.` or
// bare form, for a module that tells its shapes apart by host.
export const isFoldedHostOf = (url: URL, hosts: HostList): boolean => {
  return isHostOf(url, foldWwwHosts(hosts))
}

// A host check for a brand's own domain under `.com` or a country ending, as `google.de`,
// `google.co.uk` or `yandex.com.tr`, with the labels in front that `labels` takes, such as
// `/^(?:www\.)?$/`. The country is read with trousse's `isRegion`, so `google.xyz` is no host.
export const getBrandHostCheck = /* #__NO_SIDE_EFFECTS__ */ (
  brand: string,
  labels: RegExp,
): HostCheck => {
  return (host) => {
    const url = `https://${host}`
    const domain = getRegistrableDomain(url)

    if (!domain || !isBrandDomainOf(url, brand)) {
      return false
    }

    const ending = domain.slice(domain.lastIndexOf('.') + 1)

    if (domain !== `${brand}.com` && !isRegion(ending)) {
      return false
    }

    return labels.test(host.slice(0, -domain.length))
  }
}

// The labels a brand can take in `host`: the one before a tld of one or two labels, so both
// `google` in `www.google.co.uk` and `google` in `google.com`, or the host itself when it has one
// label. Every registrable domain trousse's `isBrandDomainOf` reads ends in one of them. The host
// is read as `normalizeHost` writes it, as the index reads it.
export const getBrandLabels = (hostname: string): Array<string> => {
  const host = normalizeHost(hostname)
  const last = host.lastIndexOf('.')

  if (last === -1) {
    return [host]
  }

  const second = host.lastIndexOf('.', last - 1)

  if (second === -1) {
    return [host.slice(0, last)]
  }

  const third = host.lastIndexOf('.', second - 1)

  return [host.slice(second + 1, last), host.slice(third + 1, second)]
}

// The index keys for `hosts` when every one passes `regex`, each wrapped as `format` writes it. An
// empty list when none are given, and undefined when one cannot register.
const getHostKeys = (
  hosts: HostList | undefined,
  regex: RegExp,
  format: (host: string) => string,
): Array<string> | undefined => {
  if (hosts === undefined) {
    return []
  }

  const list = isString(hosts) ? [hosts] : hosts

  if (!Array.isArray(list) || !list.every((host) => isString(host) && regex.test(host))) {
    return
  }

  return list.map(format)
}

// Registers every host form `config` gives, or none when one of them cannot register or `anyHost`
// is set, so the index never skips the unwrapper on a host it matches.
const registerHosts = (
  unwrap: UrlUnwrapper,
  config: UnwrapperHosts,
  hosts: HostList | undefined,
): void => {
  if (config.anyHost) {
    return
  }

  const keys: Array<string> = []
  const forms = [
    getHostKeys(hosts, plainHostRegex, (host) => host),
    getHostKeys(config.domains, plainHostRegex, (host) => `.${host}`),
    getHostKeys(config.subdomains, plainHostRegex, (host) => `.${host}`),
    getHostKeys(config.brands, plainLabelRegex, (brand) => `${brand}.*`),
  ]

  for (const form of forms) {
    if (!form) {
      return
    }

    keys.push(...form)
  }

  unwrapperHosts.set(unwrap, keys)
}

// An unwrapper that runs `unwrap` only on a url on `hosts`, matched exactly with its `www.` or bare
// form unless `foldWww` is false, or by regex, on `domains` or any of their subdomains, only on
// `subdomains` of the domains given, or on `brands` on any tld beside any of those, or on every
// host with `anyHost`, on a path ending in `lastSegment` when given, and on a host `match` matches
// when given. The target takes the link's fragment per `appendLinkFragment`, unless
// `ignoreLinkFragment` is set. With `targets.encoded`, a url `unwrap` finds nothing in is tried
// once more with its first encoded target decoded.
export const createUnwrapper = (config: UnwrapperConfig): UrlUnwrapper => {
  const hosts =
    config.hosts === undefined || config.foldWww === false
      ? config.hosts
      : foldWwwHosts(config.hosts)

  const isOnHost = (url: URL): boolean => {
    if (config.match && !isMatchedHost(url, config.match)) {
      return false
    }

    if (config.anyHost) {
      return true
    }

    if (config.brands !== undefined) {
      if (getBrandLabels(url.hostname).some((label) => isAnyOf(label, config.brands))) {
        return true
      }

      if (config.domains !== undefined && isHostOrSubdomainOf(url, config.domains)) {
        return true
      }

      if (config.subdomains !== undefined && isSubdomainOf(url, config.subdomains)) {
        return true
      }

      return hosts !== undefined && isHostOf(url, hosts)
    }

    if (config.domains !== undefined) {
      return isHostOrSubdomainOf(url, config.domains)
    }

    if (config.subdomains !== undefined) {
      return isSubdomainOf(url, config.subdomains)
    }

    return hosts !== undefined && isHostOf(url, hosts)
  }

  const segments = isString(config.lastSegment)
    ? [config.lastSegment.toLowerCase()]
    : config.lastSegment?.map((segment) => segment.toLowerCase())

  // `getLastSegment` never returns a slash, so a segment holding one, or no segment, never matches.
  if (segments?.length === 0) {
    throw new Error('lastSegment needs at least one segment')
  }

  if (segments?.some((segment) => segment.includes('/'))) {
    throw new Error('lastSegment cannot hold a slash')
  }

  const unwrap: UrlUnwrapper = (url) => {
    if (!isOnHost(url)) {
      return
    }

    if (segments && !segments.includes(getLastSegment(url.pathname))) {
      return
    }

    let source = url
    let target = config.unwrap(url)

    if (!target && config.targets?.encoded) {
      const decoded = decodeEncodedTarget(url)

      if (decoded) {
        source = decoded
        target = config.unwrap(decoded)
      }
    }

    if (!target || config.ignoreLinkFragment) {
      return target
    }

    return appendLinkFragment(source, target)
  }

  registerHosts(unwrap, config, hosts)

  if (segments) {
    unwrapperSegments.set(unwrap, segments)
  }

  return unwrap
}

// The first target any of `shapes` finds, each shape keeping its own host and path check. The host
// index takes every shape's hosts, or none when one shape registers none, so it never skips a host
// a shape matches.
const createQueryShapesUnwrapper = (config: QueryShapesConfig): UrlUnwrapper => {
  const extractors = config.shapes.map((shape) => {
    return createQueryUnwrapper({ ...shape, ignoreLinkFragment: true })
  })

  const unwrap = createUnwrapper({
    anyHost: true,
    ignoreLinkFragment: config.ignoreLinkFragment,
    unwrap: (url) => {
      for (const extract of extractors) {
        const target = extract(url)

        if (target) {
          return target
        }
      }
    },
  })

  const keys = extractors.map((extract) => unwrapperHosts.get(extract))

  if (keys.every(isPresent)) {
    unwrapperHosts.set(unwrap, [...new Set(keys.flat())])
  }

  return unwrap
}

// An unwrapper for the target in the first of `params` that holds one, as `readParamTarget` reads
// it, or `readDecodedParamTarget` with `decode`, on a url on the hosts `createUnwrapper` takes, and
// on `path` when given: an exact path or a list, compared in any case, or a regex. A value the
// readers skip, such as an app's own `myapp://open`, a relative path such as `/local/page` or a
// title, moves on to the next param. A host with no scheme, or with a port as `example.com:8080/`,
// is repaired, unless `requireHttp` is set: then a value moves on unless it already parses as an
// http url, as `isHttpUrl` reads it, which an `anyHost` module needs to tell its carrier from
// another site's param. With `shapes`, each entry is such an unwrapper of its own, tried in order.
export const createQueryUnwrapper: CreateQueryUnwrapper = (config) => {
  if ('shapes' in config) {
    return createQueryShapesUnwrapper(config)
  }

  const { path, params, index, decode, plus, requireHttp, ...options } = config

  const isOnPath = (url: URL): boolean => {
    if (!path) {
      return true
    }

    // `search` ignores `lastIndex`, so a caller's `g` or `y` regex matches on every call.
    if (path instanceof RegExp) {
      return url.pathname.search(path) !== -1
    }

    return isAnyOf(url.pathname, path)
  }

  return createUnwrapper({
    ...options,
    unwrap: (url) => {
      if (!isOnPath(url)) {
        return
      }

      for (const param of isString(params) ? [params] : params) {
        const target = decode
          ? readDecodedParamTarget(url, param, decode, { index })
          : readParamTarget(url, param, { index, plus })

        if (!target || (requireHttp && !isHttpUrl(target))) {
          continue
        }

        return target
      }
    },
  })
}
