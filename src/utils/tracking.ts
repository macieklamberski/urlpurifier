import {
  decodeFormPart,
  decodePercent,
  getQueryPairs,
  getWwwPair,
  isAnyOf,
  isBrandDomainOf,
  isHostOf,
  isPresent,
  isString,
  stripWww,
} from 'trousse'
import { sessionIdParams } from '../tracking/session.js'
import { signatureParams, signedTargetRegexes } from '../tracking/signature.js'
import type { TrackingEntry, TrackingParam, TrackingPath } from '../types.js'
import { normalizeHost } from './hosts.js'

type TrackingMatcher = {
  literals: Set<string>
  patterns: Array<RegExp>
  entries: Array<TrackingEntry>
}

// The hostname without `www.`, as a value test sees it, the url an entry's hosts match, and each
// hosts list's answer for that url.
export type PairHost = {
  host: string
  url: URL | undefined
  hostMatches: Map<RegExp | ReadonlyArray<string>, boolean>
}

type QueryPair = [name: string, value: string]

type PathPairTest = (name: string, value: string) => boolean

const pathParamRegex = /;(?<name>[^;/=]+)=(?<value>[^;/]*)/g

// The name of a param that needs no value test. The generic `sid` has one, so `;sid=` stays.
const getUntestedName = (param: TrackingParam): string | undefined => {
  if (isString(param)) {
    return param.toLowerCase()
  }

  if (param instanceof RegExp || param.value || !isString(param.name)) {
    return
  }

  return param.name.toLowerCase()
}

const sessionNames = sessionIdParams.map(getUntestedName).filter(isPresent)

const trackingMatcherCache = new WeakMap<ReadonlyArray<TrackingParam>, TrackingMatcher>()

export const getTrackingMatcher = (params: ReadonlyArray<TrackingParam>): TrackingMatcher => {
  let cached = trackingMatcherCache.get(params)

  if (!cached) {
    const literals = new Set<string>()
    const patterns: Array<RegExp> = []
    const entries: Array<TrackingEntry> = []

    for (const param of params) {
      if (isString(param)) {
        literals.add(param.toLowerCase())
        continue
      }

      if (param instanceof RegExp) {
        patterns.push(param)
        continue
      }

      // A host and its `www.` form match alike, so `smzdm.com` covers `www.smzdm.com`.
      if (Array.isArray(param.hosts)) {
        entries.push({ ...param, hosts: param.hosts.flatMap(getWwwPair) })
        continue
      }

      entries.push(param)
    }

    cached = {
      literals,
      patterns,
      entries,
    }
    trackingMatcherCache.set(params, cached)
  }

  return cached
}

// `search` ignores `lastIndex`, so a caller's `g` or `y` pattern matches on every call.
const matchesPattern = (text: string, pattern: RegExp): boolean => {
  return text.search(pattern) !== -1
}

// An entry's hosts list carries each host's `www.` form, built once with the matcher. A host
// pattern is also tested on the host without `www.`, and it alone reads a host that does not parse,
// so one that excludes a few hosts still matches an empty host.
const isPairHostOf = (pairHost: PairHost, hosts: RegExp | ReadonlyArray<string>): boolean => {
  if (!pairHost.url) {
    return hosts instanceof RegExp && matchesPattern(pairHost.host, hosts)
  }

  let isMatch = pairHost.hostMatches.get(hosts)

  if (isMatch === undefined) {
    isMatch =
      isHostOf(pairHost.url, hosts) ||
      (hosts instanceof RegExp && matchesPattern(pairHost.host, hosts))
    pairHost.hostMatches.set(hosts, isMatch)
  }

  return isMatch
}

const matchesEntry = (
  entry: TrackingEntry,
  name: string,
  value: string,
  pairHost: PairHost,
): boolean => {
  const isNameMatch = isString(entry.name)
    ? isAnyOf(entry.name, name, (value) => value.toLowerCase())
    : matchesPattern(name, entry.name)

  if (!isNameMatch) {
    return false
  }

  if (entry.hosts && !isPairHostOf(pairHost, entry.hosts)) {
    return false
  }

  if (entry.value instanceof RegExp) {
    return matchesPattern(value, entry.value)
  }

  if (entry.value) {
    return entry.value(value, pairHost.host)
  }

  return true
}

export const getPairHost = (url: URL): PairHost => {
  return { host: stripWww(normalizeHost(url)), url, hostMatches: new Map() }
}

// A query pair decoded as `URLSearchParams` decodes it, except that an escape that is not UTF-8,
// such as `%FC`, stays as written.
const readQueryPair = (pair: string): QueryPair | undefined => {
  if (!pair) {
    return
  }

  const separator = pair.indexOf('=')
  const name = separator === -1 ? pair : pair.slice(0, separator)
  const value = separator === -1 ? '' : pair.slice(separator + 1)

  return [decodeFormPart(name), decodeFormPart(value)]
}

// The query's pairs as written, split as getQueryPairs splits them: one leading `?` after the url's
// own is dropped, so `page??utm_source=` reads `utm_source` as its first name.
export const getRawQueryPairs = (url: URL): Array<string> => {
  const query = url.search.slice(1)

  return (query.startsWith('?') ? query.slice(1) : query).split('&')
}

// Takes the lowercased name and the decoded value.
export const isTrackedPair = (
  matcher: TrackingMatcher,
  name: string,
  value: string,
  pairHost: PairHost,
): boolean => {
  if (matcher.literals.has(name)) {
    return true
  }

  if (matcher.patterns.some((pattern) => matchesPattern(name, pattern))) {
    return true
  }

  return matcher.entries.some((entry) => matchesEntry(entry, name, value, pairHost))
}

const hasSignedTarget = (url: URL): boolean => {
  const target = `${url.pathname}${url.search}`

  return signedTargetRegexes.some((regex) => regex.test(target))
}

// Param names match in any case but are never trimmed: a server reads ` sig` as a name of its own.
const isSignedUrl = (url: URL): boolean => {
  if (hasSignedTarget(url)) {
    return true
  }

  const matcher = getTrackingMatcher(signatureParams)
  const pairHost = getPairHost(url)

  return getQueryPairs(url).some(([name, value]) => {
    return isTrackedPair(matcher, name.toLowerCase(), value, pairHost)
  })
}

// Java servlet containers write the session id into the path, `/page;jsessionid=<id>`. Other
// path params, as `;ts=1`, address the resource.
const deleteSessionPairs = (url: URL, isDeleted: PathPairTest): void => {
  const pathname = url.pathname.replace(pathParamRegex, (param, name: string, value: string) => {
    if (isAnyOf(name, sessionNames) && isDeleted(name.toLowerCase(), decodePercent(value))) {
      return ''
    }

    return param
  })

  if (pathname !== url.pathname) {
    url.pathname = pathname
  }
}

// A wrapper path can carry a session id, as `/external-link.jspa;jsessionid=<id>?url=`, which an
// unwrapper matching the exact path misses, whatever tracking list the caller passes. A signed url
// keeps its path whole.
export const deleteSessionPathParams = (url: URL): void => {
  if (!url.pathname.includes(';')) {
    return
  }

  if (isSignedUrl(url)) {
    return
  }

  deleteSessionPairs(url, () => true)
}

// Delete tracking params in place, from the query, and the session ids among them from
// `;name=value` path params. Literal names match case-insensitively, and patterns are tested
// against the lowercased name. A signed url is kept whole.
export const deleteTrackingParams = (
  url: URL,
  trackingParams: ReadonlyArray<TrackingParam>,
): void => {
  if (isSignedUrl(url)) {
    return
  }

  const pairs = getRawQueryPairs(url)
  const entries = pairs.map(readQueryPair)

  const matcher = getTrackingMatcher(trackingParams)

  const pairHost = getPairHost(url)

  deleteSessionPairs(url, (name, value) => isTrackedPair(matcher, name, value, pairHost))

  if (!url.search) {
    return
  }

  // Kept pairs stay byte-for-byte: re-serializing through URLSearchParams turns
  // `%20` into `+`, `flag` into `flag=` and escapes `;`, which servers can read differently.
  const keptPairs = pairs.filter((_pair, index) => {
    const entry = entries[index]

    // An empty pair goes with the stripped ones, or `?a=1&&fbclid=abc` keeps a separator `?a=1`
    // lacks. A url with nothing stripped keeps its empty pairs.
    if (!entry) {
      return false
    }

    const [key, value] = entry
    const name = key.toLowerCase()

    return !isTrackedPair(matcher, name, value, pairHost)
  })

  if (keptPairs.length === pairs.filter(Boolean).length) {
    return
  }

  url.search = keptPairs.join('&')
}

const isOnPathHost = (pairHost: PairHost, rule: TrackingPath): boolean => {
  if (!pairHost.url || (rule.match && !isHostOf(pairHost.url, rule.match))) {
    return false
  }

  if (rule.brands !== undefined && isBrandDomainOf(pairHost.url, rule.brands)) {
    return true
  }

  if (!rule.hosts) {
    return false
  }

  const hosts = Array.isArray(rule.hosts) ? rule.hosts.flatMap(getWwwPair) : rule.hosts

  return isPairHostOf(pairHost, hosts)
}

// Cut what each rule on the url's host matches in the path, in place. A signed url is kept whole.
export const deleteTrackingPaths = (url: URL, trackingPaths: ReadonlyArray<TrackingPath>): void => {
  const pairHost = getPairHost(url)

  for (const rule of trackingPaths) {
    if (!isOnPathHost(pairHost, rule)) {
      continue
    }

    const pathname = url.pathname.replace(rule.path, '')

    if (pathname !== url.pathname && !isSignedUrl(url)) {
      url.pathname = pathname
    }
  }
}
