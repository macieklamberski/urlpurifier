import {
  decodeFormPart,
  getQueryPairs,
  getWwwPair,
  isAnyOf,
  isHostOf,
  isString,
  stripWww,
} from 'trousse'
import { base64UrlCharPattern } from '../constants.js'
import { sessionIdParams } from '../tracking/session.js'
import type { TrackingEntry, TrackingParam } from '../types.js'
import { normalizeHost } from './hosts.js'

type TrackingMatcher = {
  literals: Set<string>
  sessionLiterals: Array<string> // The session ids among `literals`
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

// A signature covers the rest of the query, so dropping any param from it makes the server reject
// the url, as a CDN answers 401 to a signed file url without its `ts`. Matched in any case but
// never trimmed: a server reads ` sig` as a name of its own.
const signatureParams = [
  'sig', // Generic CDN and redirect signature
  'signature', // CloudFront, AWS Signature Version 2
  'x-amz-signature', // AWS Signature Version 4 presigned url
  'x-goog-signature', // Google Cloud Storage V4 signed url
]

const pathParamRegex = /;(?<name>[^;/=]+)=[^;/]*/g

// A SHA-256 digest in base64url.
const stSignatureRegex = new RegExp(`^${base64UrlCharPattern}{43}$`)

const sessionLiterals = sessionIdParams.filter(isString).map((param) => param.toLowerCase())

const trackingMatcherCache = new WeakMap<ReadonlyArray<TrackingParam>, TrackingMatcher>()

const alibabaDirectMailHosts = getWwwPair('dm-cn.aliyuncs.com')
const zaraImageHosts = ['static.zara.net']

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
      sessionLiterals: sessionLiterals.filter((name) => literals.has(name)),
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
// pattern is also tested on the host without `www.`.
const isPairHostOf = (pairHost: PairHost, hosts: RegExp | ReadonlyArray<string>): boolean => {
  if (!pairHost.url) {
    return false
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

const isSignaturePair = (pair: QueryPair): boolean => {
  return isAnyOf(pair[0], signatureParams, (value) => value.toLowerCase())
}

// The query's pairs as written, split as getQueryPairs splits them: one leading `?` after the url's
// own is dropped, so `page??utm_source=` reads `utm_source` as its first name.
const getRawQueryPairs = (url: URL): Array<string> => {
  const query = url.search.slice(1)

  return (query.startsWith('?') ? query.slice(1) : query).split('&')
}

// An image CDN signs `ts` into `st` and answers 403 without it, but accepts any added param. A
// plain `st=1` or `st=news` is no signature.
const isStSignaturePair = (pair: QueryPair | undefined): boolean => {
  if (!pair) {
    return false
  }

  return isAnyOf(pair[0], 'st') && stSignatureRegex.test(pair[1])
}

// Whether the server refuses the url once its `ts` is gone.
const needsTs = (
  url: URL,
  pairHost: PairHost,
  entries: ReadonlyArray<QueryPair | undefined>,
): boolean => {
  // Zara redirects an image url to the picture, and answers 404 when `ts` is missing or changed.
  if (isPairHostOf(pairHost, zaraImageHosts)) {
    return true
  }

  // Alibaba DirectMail click urls answer 400 without their `ts` and do not check their `sign`.
  if (isAnyOf(url.pathname, '/trace/v1/report') && isPairHostOf(pairHost, alibabaDirectMailHosts)) {
    return true
  }

  return entries.some(isStSignaturePair)
}

const hasSignatureParam = (url: URL): boolean => {
  return getQueryPairs(url).some(isSignaturePair)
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

// Java servlet containers write the session id into the path, `/page;jsessionid=<id>`. Other
// path params, as `;ts=1`, address the resource.
const deletePathParams = (url: URL, names: Array<string>): void => {
  const pathname = url.pathname.replace(pathParamRegex, (param, name: string) => {
    if (isAnyOf(name, names)) {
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

  if (hasSignatureParam(url)) {
    return
  }

  deletePathParams(url, sessionLiterals)
}

// Delete tracking params in place, from the query, and the session ids among them from
// `;name=value` path params. Literal names match case-insensitively, and patterns are tested
// against the lowercased name. A url whose query carries a signature param is kept whole.
export const deleteTrackingParams = (
  url: URL,
  trackingParams: ReadonlyArray<TrackingParam>,
): void => {
  if (hasSignatureParam(url)) {
    return
  }

  const pairs = getRawQueryPairs(url)
  const entries = pairs.map(readQueryPair)

  const matcher = getTrackingMatcher(trackingParams)

  deletePathParams(url, matcher.sessionLiterals)

  if (!url.search) {
    return
  }

  const pairHost = getPairHost(url)
  const keepsTs = needsTs(url, pairHost, entries)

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

    if (keepsTs && name === 'ts') {
      return true
    }

    return !isTrackedPair(matcher, name, value, pairHost)
  })

  if (keptPairs.length === pairs.filter(Boolean).length) {
    return
  }

  url.search = keptPairs.join('&')
}
