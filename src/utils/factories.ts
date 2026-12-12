import {
  isAnyOf,
  isBrandDomainOf,
  isFunction,
  isHostOf,
  isHostOrSubdomainOf,
  isPresent,
  isString,
  isSubdomainOf,
} from 'trousse'
import type { UrlUnwrapper, UrlUnwrapperOptions } from '../types.js'
import { foldWwwHosts, getLastSegment, type HostList, normalizeHost } from './hosts.js'
import type { PlusReading } from './params.js'
import {
  appendLinkFragment,
  decodeEncodedTarget,
  isHttpTarget,
  readDecodedParamTarget,
  readParamTarget,
  readPathTarget,
  type TargetDecoder,
  type TargetScheme,
} from './targets.js'

// `hosts` matches a host exactly, or by regex, and a plain host also matches its `www.` or bare
// form. `domains` also matches every subdomain, and `subdomains` matches only the subdomains, never
// the domain itself. `brands` matches a brand on any ending, as trousse's `isBrandDomainOf` reads
// it, and with any of the other three also those. A `match` regex then picks the brand's
// subdomains, such as `/^news\.google\./`. `anyHost` matches every host, for a path shape senders
// run on their own domains, and skips the host index.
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
  unwrap: (url: URL, options: UrlUnwrapperOptions) => string | undefined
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
    requireHttp?: boolean // A value counts only when the url repair turns it into an http url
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

export type PathUnwrapperConfig = UnwrapperBaseConfig & {
  prefix: RegExp // Anchor with `^`: the target is read from where its match ends
  scheme?: TargetScheme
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

const plainHostRegex = /^[a-z0-9-]+(?:\.[a-z0-9-]+)+$/
const plainLabelRegex = /^[a-z0-9-]+$/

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
      if (isBrandDomainOf(url, config.brands)) {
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

  const unwrap: UrlUnwrapper = (url, options = {}) => {
    if (!isOnHost(url)) {
      return
    }

    if (segments && !segments.includes(getLastSegment(url.pathname))) {
      return
    }

    let source = url
    let target = config.unwrap(url, options)

    if (!target && config.targets?.encoded) {
      const decoded = decodeEncodedTarget(url)

      if (decoded) {
        source = decoded
        target = config.unwrap(decoded, options)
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
    unwrap: (url, options) => {
      for (const extract of extractors) {
        const target = extract(url, options)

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
// is repaired. With `requireHttp`, a value moves on unless the url repair turns it into an http
// url, as `isHttpTarget` reads it, which an `anyHost` module needs to tell its carrier from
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
    unwrap: (url, options) => {
      if (!isOnPath(url)) {
        return
      }

      for (const param of isString(params) ? [params] : params) {
        const target = decode
          ? readDecodedParamTarget(url, param, decode, { ...options, index })
          : readParamTarget(url, param, { ...options, index, plus })

        if (!target || (requireHttp && !isHttpTarget(target, options))) {
          continue
        }

        return target
      }
    },
  })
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
