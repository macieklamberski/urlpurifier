import {
  fixEscapedAmpersands,
  normalizeUrl,
  parseBuiltUrl,
  parseHttpUrl,
  parseResolvedUrl,
  parseUrl,
  type ResolvedUrl,
  stripWww,
  toBuiltUrl,
  toRawUrl,
} from 'trousse'
import { controlCharactersRegex } from './constants.js'
import { defaultTrackingParams, defaultTrackingPaths, defaultUnwrappers } from './defaults.js'
import type {
  PurifyUrlOptions,
  TrackingParam,
  UnwrapUrlOptions,
  UrlUnwrapper,
  UrlUnwrapperOptions,
} from './types.js'
import { unwrapperHosts, unwrapperSegments } from './utils/factories.js'
import { getBrandLabels, getLastSegment, normalizeHost } from './utils/hosts.js'
import { repairTarget } from './utils/targets.js'
import {
  deleteSessionPathParams,
  deleteTrackingParams,
  deleteTrackingPaths,
  getPairHost,
  getTrackingMatcher,
  isTrackedPair,
  type PairHost,
} from './utils/tracking.js'

// Drops a target that holds a control character, then repairs a scheme such as
// `http:// https://host` and a host such as `example.com)` through `repairTarget`.
const cleanTarget = (
  target: string | undefined,
  url: URL,
  options: UrlUnwrapperOptions,
): ResolvedUrl | undefined => {
  if (!target) {
    return
  }

  // A line feed after the target, as in `https://example.com/post%0A`, is no part of it.
  const trimmed = target.trim()

  // The url parser drops a tab or a line feed inside a url, so the check reads the raw target.
  if (controlCharactersRegex.test(trimmed)) {
    return
  }

  return repairTarget(toRawUrl(trimmed), url.origin, options)
}

type UnwrapperIndex = {
  byHost: Map<string, Array<UrlUnwrapper>>
  bySegment: Map<string, Array<UrlUnwrapper>>
  rest: Array<UrlUnwrapper>
  domainLength: number // Longest registered `.domain`, 0 when none
  hasBrands: boolean // Whether any `brand.*` registered
}

// A list seen once maps to undefined and gets no index, so a caller passing a new array per call
// pays no build. The second arrival of the same array builds it.
const unwrapperIndexes = new WeakMap<ReadonlyArray<UrlUnwrapper>, UnwrapperIndex | undefined>()

// Each host, each `.domain` that also matches its subdomains, and each last path segment maps to
// the unwrappers registered for it plus every unregistered one, in list order, so the first match
// is the one a full scan finds. Any other host and path gets only the unregistered ones.
const buildUnwrapperIndex = (unwrappers: ReadonlyArray<UrlUnwrapper>): UnwrapperIndex => {
  const byHost = new Map<string, Array<UrlUnwrapper>>()
  const bySegment = new Map<string, Array<UrlUnwrapper>>()
  const rest: Array<UrlUnwrapper> = []
  let domainLength = 0
  let hasBrands = false

  for (const unwrap of unwrappers) {
    const hosts = unwrapperHosts.get(unwrap)
    const segments = unwrapperSegments.get(unwrap)

    if (segments) {
      for (const segment of segments) {
        const list = bySegment.get(segment)

        if (!list) {
          bySegment.set(segment, [...rest, unwrap])
          continue
        }

        if (list.at(-1) !== unwrap) {
          list.push(unwrap)
        }
      }

      continue
    }

    if (!hosts) {
      rest.push(unwrap)

      for (const list of byHost.values()) {
        list.push(unwrap)
      }

      for (const list of bySegment.values()) {
        list.push(unwrap)
      }

      continue
    }

    for (const host of hosts) {
      const list = byHost.get(host)

      if (host.startsWith('.')) {
        domainLength = Math.max(domainLength, host.length)
      }

      if (host.endsWith('.*')) {
        hasBrands = true
      }

      if (!list) {
        byHost.set(host, [...rest, unwrap])
        continue
      }

      if (list.at(-1) !== unwrap) {
        list.push(unwrap)
      }
    }
  }

  return { byHost, bySegment, rest, domainLength, hasBrands }
}

const getUnwrapperIndex = (unwrappers: ReadonlyArray<UrlUnwrapper>): UnwrapperIndex | undefined => {
  if (!unwrapperIndexes.has(unwrappers)) {
    unwrapperIndexes.set(unwrappers, undefined)
    return
  }

  let index = unwrapperIndexes.get(unwrappers)

  if (!index) {
    index = buildUnwrapperIndex(unwrappers)
    unwrapperIndexes.set(unwrappers, index)
  }

  return index
}

const getCandidates = (
  url: URL,
  unwrappers: ReadonlyArray<UrlUnwrapper>,
  index: UnwrapperIndex | undefined,
): ReadonlyArray<UrlUnwrapper> => {
  if (!index) {
    return unwrappers
  }

  const host = normalizeHost(url)
  const exact = index.byHost.get(host)
  const segment = index.bySegment.size
    ? index.bySegment.get(getLastSegment(url.pathname))
    : undefined

  if (!index.domainLength && !index.hasBrands && !segment) {
    return exact ?? index.rest
  }

  const suffixLists: Array<Array<UrlUnwrapper>> = []
  let start = host.length

  // Walks the `.domain` suffixes from the right and stops past the longest registered one, so a
  // host with thousands of labels costs as much as its last few.
  while (start !== -1 && host.length - start < index.domainLength) {
    start = start > 0 ? host.lastIndexOf('.', start - 1) : -1

    const list = index.byHost.get(start === -1 ? `.${host}` : host.slice(start))

    if (list) {
      suffixLists.push(list)
    }
  }

  const lists: Array<Array<UrlUnwrapper>> = exact ? [exact] : []

  lists.push(...suffixLists.reverse())

  if (index.hasBrands) {
    for (const label of getBrandLabels(host)) {
      const list = index.byHost.get(`${label}.*`)

      if (list) {
        lists.push(list)
      }
    }
  }

  if (segment) {
    lists.push(segment)
  }

  if (lists.length === 0) {
    return index.rest
  }

  if (lists.length === 1) {
    return lists[0]
  }

  // A host under several registered domains, or on a registered path, runs their unwrappers merged
  // back into list order.
  const matched = new Set(lists.flat())

  return unwrappers.filter((unwrap) => matched.has(unwrap))
}

// A page that escapes its markup twice leaves `&amp;` in the query, so every pair after it reads as
// `amp;{name}` and no unwrapper finds its carrier.
const unescapeAmpersands = (url: URL): URL => {
  const { href } = url
  const unescaped = fixEscapedAmpersands(href)

  if (unescaped === href) {
    return url
  }

  // biome-ignore lint/plugin/noUrlHookBypass: The caller's hooks already read the link, and only `&amp;` changes.
  return parseUrl(unescaped) ?? url
}

const applyUnwrappers = (
  written: URL,
  unwrappers: ReadonlyArray<UrlUnwrapper>,
  index: UnwrapperIndex | undefined,
  options: UrlUnwrapperOptions,
): ResolvedUrl | undefined => {
  const url = unescapeAmpersands(written)

  for (const unwrap of getCandidates(url, unwrappers, index)) {
    const target = cleanTarget(unwrap(url, options), url, options)

    if (target) {
      return target
    }
  }

  // A wrapper written with a doubled slash, `//safety/go`, matches only once collapsed. The url as
  // written goes first, so a target whose own path holds `//` keeps it.
  if (url.pathname.includes('//')) {
    // biome-ignore lint/plugin/noUrlHookBypass: The caller's hooks already read the link, and only its slashes collapse.
    const collapsed = parseUrl(normalizeUrl(url.href, { collapseSlashes: true }))

    if (collapsed && collapsed.href !== url.href) {
      const target = applyUnwrappers(collapsed, unwrappers, index, options)

      if (target) {
        return target
      }
    }
  }

  // A session id in the wrapper's path, `/external-link.jspa;jsessionid=<id>`, hides its exact
  // path. The url as written goes first, so a target carrying a session id keeps it.
  if (!url.pathname.includes(';')) {
    return
  }

  // biome-ignore lint/plugin/noUrlHookBypass: The caller's hooks already read the link, and only its path params go.
  const sessionless = parseUrl(url.href)

  if (sessionless) {
    deleteSessionPathParams(sessionless)
  }

  if (!sessionless || sessionless.href === url.href) {
    return
  }

  return applyUnwrappers(sessionless, unwrappers, index, options)
}

// `Array.isArray` narrows a readonly array union to `any[]` and leaves the other member in place.
const isUnwrapperList = (
  value: ReadonlyArray<UrlUnwrapper> | UnwrapUrlOptions | undefined,
): value is ReadonlyArray<UrlUnwrapper> => {
  return Array.isArray(value)
}

// Apply unwrappers in order and return the first extracted target URL that survives cleaning,
// serialized as in purifyUrl, or undefined when none match or the input cannot be parsed. Opens
// one wrapper unless `maxUnwrapDepth` allows more, then returns the innermost target.
export function unwrapUrl(url: string, options?: UnwrapUrlOptions): string | undefined
/** @deprecated Pass the list as `{ unwrappers }` instead. Removed in 4.0.0. */
export function unwrapUrl(url: string, unwrappers: ReadonlyArray<UrlUnwrapper>): string | undefined
export function unwrapUrl(
  url: string,
  unwrappersOrOptions?: ReadonlyArray<UrlUnwrapper> | UnwrapUrlOptions,
): string | undefined {
  const options = isUnwrapperList(unwrappersOrOptions)
    ? { unwrappers: unwrappersOrOptions }
    : unwrappersOrOptions
  const unwrappers = options?.unwrappers ?? defaultUnwrappers
  const maxUnwrapDepth = options?.maxUnwrapDepth ?? 1
  const unwrapOptions: UrlUnwrapperOptions = {
    repairUrlFn: options?.repairUrlFn,
    resolveUrlFn: options?.resolveUrlFn,
  }
  // biome-ignore lint/plugin/noUrlHookBypass: The caller's url hooks already repaired and resolved the input.
  const parsed = parseUrl(url)

  if (!parsed) {
    return
  }

  const index = getUnwrapperIndex(unwrappers)
  let target: URL | undefined

  for (let depth = 0; depth < maxUnwrapDepth; depth++) {
    const nextTarget = parseResolvedUrl(
      applyUnwrappers(target ?? parsed, unwrappers, index, unwrapOptions),
    )

    if (!nextTarget) {
      break
    }

    target = nextTarget
  }

  return target?.href
}

// Remove tracking params, matching names case-insensitively, and return the cleaned URL in the
// URL Standard serialization. Input that is no http(s) url is returned unchanged.
export const stripTrackingParams = (
  url: string,
  trackingParams: ReadonlyArray<TrackingParam> = defaultTrackingParams,
): string => {
  // biome-ignore lint/plugin/noUrlHookBypass: Takes no url hooks, and reads the caller's url as given.
  const parsed = parseHttpUrl(url)

  if (!parsed) {
    return url
  }

  deleteTrackingParams(parsed, trackingParams)

  return parsed.href
}

// Answer whether one query pair is tracking on a url with this hostname, as purifyUrl decides it.
// It never sees the path or the other pairs, so a `;name=value` path param and the signature rule
// need purifyUrl. `name` and `value` arrive percent-decoded, as purifyUrl decodes them, and `value`
// is undefined with no `=`.
export const isTrackingParam = (
  name: string,
  value: string | undefined,
  hostname: string,
  trackingParams: ReadonlyArray<TrackingParam> = defaultTrackingParams,
): boolean => {
  const matcher = getTrackingMatcher(trackingParams)
  const url = parseBuiltUrl(toBuiltUrl(`https://${hostname}`))
  const pairHost: PairHost = url
    ? getPairHost(url)
    : { host: stripWww(hostname.toLowerCase()), url: undefined, hostMatches: new Map() }

  return isTrackedPair(matcher, name.toLowerCase(), value ?? '', pairHost)
}

// Unwrap redirect/affiliate wrappers, then strip tracking params and tracking parts of the path, and
// return the result in the URL Standard serialization. Input that is no http(s) url is returned unchanged.
export const purifyUrl = (url: string, options?: PurifyUrlOptions): string => {
  const unwrappers = options?.unwrappers ?? defaultUnwrappers
  const trackingParams = options?.trackingParams ?? defaultTrackingParams
  const trackingPaths = options?.trackingPaths ?? defaultTrackingPaths
  const maxUnwrapDepth = options?.maxUnwrapDepth ?? 12
  const unwrapOptions: UrlUnwrapperOptions = {
    repairUrlFn: options?.repairUrlFn,
    resolveUrlFn: options?.resolveUrlFn,
  }

  // biome-ignore lint/plugin/noUrlHookBypass: The hooks serve a wrapper's target, and the caller's url is read as given.
  const parsed = parseHttpUrl(url)

  if (!parsed) {
    return url
  }

  const index = getUnwrapperIndex(unwrappers)
  let current = parsed
  let depth = 0
  let isStripped = false

  // Wrappers can nest (an email gateway wrapping a search redirect), so unwrap repeatedly up to the
  // depth limit. A stripped param can hide a target, as in `href.li/?fbclid=1&https://example.com`,
  // so a url the strip changed is unwrapped again.
  while (true) {
    const target =
      depth < maxUnwrapDepth
        ? applyUnwrappers(current, unwrappers, index, unwrapOptions)
        : undefined
    const targetParsed = parseResolvedUrl(target)

    if (targetParsed) {
      current = targetParsed
      depth += 1
      isStripped = false
      continue
    }

    if (isStripped) {
      return current.href
    }

    const { href } = current

    deleteTrackingParams(current, trackingParams)
    deleteTrackingPaths(current, trackingPaths)

    if (current.href === href) {
      return href
    }

    isStripped = true
  }
}
