import { getHostname, getWwwPair, isHostOf, isString, type Pattern, toPatternList } from 'trousse'

export type HostList = Pattern | ReadonlyArray<Pattern>

// The url's hostname in lowercase without its trailing dot, as `isHostOf` compares it:
// `example.com.` names the same host as `example.com`.
export const normalizeHost = (url: URL): string => {
  return getHostname(url)?.toLowerCase() ?? ''
}

// The last segment of `pathname` in lowercase, with one trailing slash ignored, so `/a/go.php` and
// `/a/go.php/` both give `go.php`, and `/` gives an empty segment.
export const getLastSegment = (pathname: string): string => {
  const end = pathname.length > 1 && pathname.endsWith('/') ? pathname.length - 1 : pathname.length

  return pathname.slice(pathname.lastIndexOf('/', end - 1) + 1, end).toLowerCase()
}

// `hosts` with each plain host's `www.` or bare form beside it, so either spelling matches and
// registers. A regex is kept as written.
export const foldWwwHosts = (hosts: HostList): Array<Pattern> => {
  const list = toPatternList(hosts)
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

// The labels a brand can take in `host`: the one before a tld of one or two labels, so both
// `google` in `www.google.co.uk` and `google` in `google.com`, or the host itself when it has one
// label. The host index looks a brand up by these, and every brand `isBrandDomainOf` takes is one
// of them. The host is one `normalizeHost` gave, as the index reads it.
export const getBrandLabels = (host: string): Array<string> => {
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
