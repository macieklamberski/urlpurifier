import type { RepairUrlFn, ResolveUrlFn } from 'trousse'
import type { HostMatch } from './utils/factories.js'
import type { HostList } from './utils/hosts.js'
import type { TargetScheme } from './utils/targets.js'

export type { RepairUrlFn, ResolveUrlFn } from 'trousse'

// What `purifyUrl` passes to every unwrapper. A target is repaired with `repairUrlFn` and resolved
// with `resolveUrlFn`, trousse's `repairUrl` and `resolveUrl` when they are not given.
export type UrlUnwrapperOptions = {
  repairUrlFn?: RepairUrlFn
  resolveUrlFn?: ResolveUrlFn
}

// What `unwrapUrl` takes in place of a bare unwrapper list.
export type UnwrapUrlOptions = {
  unwrappers?: ReadonlyArray<UrlUnwrapper>
  maxUnwrapDepth?: number
  repairUrlFn?: RepairUrlFn
  resolveUrlFn?: ResolveUrlFn
}

// Extracts the wrapped target URL when the given URL matches a known
// redirect or tracking wrapper. Returns undefined when it does not apply.
export type UrlUnwrapper = (url: URL, options?: UrlUnwrapperOptions) => string | undefined

// Answers whether a param's decoded value is tracking, given the url's hostname without `www.`.
export type TrackingValueTest = (value: string, host: string) => boolean

// A param that is tracking only with some values or only on some hosts. `name` matches as a
// literal or pattern does, `value` tests the decoded value, and `hosts` lists exact hostnames
// without `www.` or is a pattern tested against one.
export type TrackingEntry = {
  name: string | RegExp
  value?: RegExp | TrackingValueTest
  hosts?: Array<string> | RegExp
}

// A literal param name (matched case-insensitively), a pattern tested against the lowercased
// param name, or an entry. Patterns should be anchored (^...$).
export type TrackingParam = string | RegExp | TrackingEntry

type TrackingPathHosts =
  | { hosts: Array<string> | RegExp; brands?: string | ReadonlyArray<string> }
  | { brands: string | ReadonlyArray<string>; hosts?: Array<string> | RegExp }

// A part of the path that is tracking on some hosts: whatever `path` matches in the pathname is cut.
// `hosts` matches as a tracking entry's does, and `brands` and `match` as an unwrapper's do.
export type TrackingPath = TrackingPathHosts & {
  path: RegExp
  match?: RegExp // Narrows the hosts above to those it takes
}

export type PurifyUrlOptions = {
  unwrappers?: ReadonlyArray<UrlUnwrapper>
  trackingParams?: ReadonlyArray<TrackingParam>
  trackingPaths?: ReadonlyArray<TrackingPath>
  maxUnwrapDepth?: number
  repairUrlFn?: RepairUrlFn
  resolveUrlFn?: ResolveUrlFn
}

// A raw `+` read as a space, or kept as a `+`, where a service reads it one way whatever the value.
export type PlusReading = 'space' | 'keep'

export type TargetDecoder = (value: string) => string | undefined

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
    /**
     * @deprecated Has no effect, since every param read already skips a value the url repair
     * cannot read. Removed in 4.0.0.
     */
    requireHttp?: boolean
  }

export type PathUnwrapperConfig = UnwrapperBaseConfig & {
  prefix: RegExp // Anchor with `^`: the target is read from where its match ends
  scheme?: TargetScheme
}
