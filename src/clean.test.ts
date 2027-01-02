import { describe, expect, it, mock } from 'bun:test'
import { decodeBase64, getQueryParam, repairUrl, resolveUrl } from 'trousse'
import { isTrackingParam, purifyUrl, stripTrackingParams, unwrapUrl } from './clean.js'
import {
  advertisingUnwrappers,
  affiliateUnwrappers,
  archiveProxyUnwrappers,
  campaignParams,
  defaultTrackingParams,
  defaultUnwrappers,
  downloadMeasurementUnwrappers,
  emailTrackingUnwrappers,
  feedToolUnwrappers,
  housekeepingParams,
  imageProxyUnwrappers,
  subscribeIntentUnwrappers,
} from './defaults.js'
import type {
  RepairUrlFn,
  ResolveUrlFn,
  TrackingParam,
  TrackingPath,
  TrackingValueTest,
  UrlUnwrapper,
} from './types.js'
import { unwrapAddToAny } from './unwrappers/addToAny.js'
import { unwrapChartable } from './unwrappers/chartable.js'
import { unwrapEmbedly } from './unwrappers/embedly.js'
import { unwrapGenericCarrier } from './unwrappers/genericCarrier.js'
import { unwrapGoogle } from './unwrappers/google.js'
import { unwrapHrefLi } from './unwrappers/hrefLi.js'
import { unwrapOp3 } from './unwrappers/op3.js'
import { unwrapWebArchive } from './unwrappers/webArchive.js'
import {
  createQueryUnwrapper,
  createUnwrapper,
  unwrapperHosts,
  unwrapperSegments,
} from './utils/factories.js'

const defangedSchemeRegex = /^hxxps:/i
const protocolRelativeRegex = /^\/\//
const httpSchemeRegex = /^http:/
const sentPathRegex = /sent\/$/
const exampleHostRegex = /^[a-z]{2}\.example\.com$/

const exampleUnwrapper = createQueryUnwrapper({
  hosts: 'redirect.example.com',
  params: ['target'],
})

const exampleFallbackUnwrapper = createQueryUnwrapper({
  hosts: 'redirect.example.com',
  params: ['fallback'],
})

const junkHostLinks = [
  'https://chtbl.com/track/ABC123/%20www.example.com/ep.mp3',
  'https://chtbl.com/track/ABC123/.www.example.com/ep.mp3',
  'https://op3.dev/e/%20www.example.com/ep.mp3',
  'https://op3.dev/e/www.example.com:/ep.mp3',
  'https://redirect.example.com/?target=www.example.com%3A%2Fep.mp3',
]

const nestedUnwrapper = createQueryUnwrapper({
  hosts: 'outer.example.com',
  params: ['url'],
})

// A hand-written unwrapper registers no hosts, so the host index runs it on every host.
const handWrittenFallbackUnwrapper: UrlUnwrapper = (url) => {
  if (url.hostname !== 'redirect.example.com') {
    return
  }

  return getQueryParam(url, 'fallback')
}

const exampleDomainUnwrapper = createUnwrapper({
  domains: 'example.com',
  unwrap: (url) => {
    return getQueryParam(url, 'fallback')
  },
})

const exampleSubdomainUnwrapper = createUnwrapper({
  subdomains: 'example.com',
  unwrap: (url) => {
    return getQueryParam(url, 'fallback')
  },
})

const exampleSegmentUnwrapper = createUnwrapper({
  anyHost: true,
  lastSegment: 'go.php',
  unwrap: (url) => {
    return getQueryParam(url, 'target')
  },
})

const exampleHostUnwrapper = createUnwrapper({
  hosts: 'redirect.example.com',
  unwrap: (url) => {
    return getQueryParam(url, 'target')
  },
})

// A base64 carrier holding the raw bytes of a legacy-charset target.
const base64Unwrapper: UrlUnwrapper = (url) => {
  if (url.hostname !== 'base64.example.com') {
    return
  }

  return decodeBase64(url.searchParams.get('u') ?? '')
}

const sessionParamRegex = /^session_[a-z]$/
const emptyRegex = /^$/
const longHexRegex = /^[0-9a-f]{32}$/
const everyNameRegex = /^/
const exceptIdRegex = /^(?!id$)/
const shopHostRegex = /(?:^|\.)shop\.example$/
const wwwShopHostRegex = /^www\.shop\.example$/
const legacyFromRegex = /^b%FCcher\.example$/
const spacedFromRegex = /^a b$/
const utmFamilyRegex = /^utm_[a-z0-9_-]+$/
const goHostRegex = /^go\d\.example\.org$/

describe('unwrapUrl', () => {
  it('should return the target from the matching unwrapper', () => {
    const value = 'https://redirect.example.com/?target=https%3A%2F%2Fexample.com%2Fpost'
    const expected = 'https://example.com/post'

    expect(unwrapUrl(value, [nestedUnwrapper, exampleUnwrapper])).toBe(expected)
  })

  it('should unwrap a wrapper whose path carries a jsessionid', () => {
    const value =
      'https://community.example.com/external-link.jspa;jsessionid=ABC123?url=https%3A%2F%2Fexample.org%2Fpage'
    const expected = 'https://example.org/page'

    expect(unwrapUrl(value)).toBe(expected)
  })

  it('should keep a session id the target carries', () => {
    const value =
      'https://web.archive.org/web/20220504074956/https://www.example.com/page.html;jsessionid=C946'
    const expected = 'https://www.example.com/page.html;jsessionid=C946'

    expect(unwrapUrl(value, [unwrapWebArchive])).toBe(expected)
  })

  it('should return the first match when multiple unwrappers match', () => {
    const value =
      'https://redirect.example.com/?target=https%3A%2F%2Fexample.com%2Ffirst&fallback=https%3A%2F%2Fexample.com%2Fsecond'
    const expected = 'https://example.com/first'

    expect(unwrapUrl(value, [exampleUnwrapper, exampleFallbackUnwrapper])).toBe(expected)
  })

  it('should keep an unregistered unwrapper ahead of a registered one on the same host', () => {
    const value =
      'https://redirect.example.com/?target=https%3A%2F%2Fexample.com%2Fsecond&fallback=https%3A%2F%2Fexample.com%2Ffirst'
    const unwrappers = [handWrittenFallbackUnwrapper, exampleUnwrapper]
    const expected = 'https://example.com/first'

    unwrapUrl(value, unwrappers)

    expect(unwrapUrl(value, unwrappers)).toBe(expected)
  })

  it('should run every registered unwrapper on a shared host once its list is indexed', () => {
    const value = 'https://redirect.example.com/?fallback=https%3A%2F%2Fexample.com%2Fpost'
    const unwrappers = [exampleUnwrapper, exampleFallbackUnwrapper]
    const expected = 'https://example.com/post'

    unwrapUrl(value, unwrappers)

    expect(unwrapUrl(value, unwrappers)).toBe(expected)
  })

  it('should skip a registered unwrapper on another host once its list arrives a second time', () => {
    const value = 'https://example.org/?target=https%3A%2F%2Fexample.com%2Fpost'
    const unwrap = mock(exampleUnwrapper)
    const unwrappers = [unwrap]
    const expected = 1

    unwrapperHosts.set(unwrap, ['redirect.example.com'])
    unwrapUrl(value, unwrappers)
    unwrapUrl(value, unwrappers)

    expect(unwrap).toHaveBeenCalledTimes(expected)
  })

  it('should skip a path unwrapper on another path once its list arrives a second time', () => {
    const value = 'https://forum.example.org/away.php?target=https%3A%2F%2Fexample.com%2Fpost'
    const unwrap = mock(exampleSegmentUnwrapper)
    const unwrappers = [unwrap]
    const expected = 1

    unwrapperSegments.set(unwrap, ['go.php'])
    unwrapUrl(value, unwrappers)
    unwrapUrl(value, unwrappers)

    expect(unwrap).toHaveBeenCalledTimes(expected)
  })

  it('should run an unregistered unwrapper listed before a path unwrapper on its path', () => {
    const value =
      'https://redirect.example.com/go.php?target=https%3A%2F%2Fexample.org%2Fsecond&fallback=https%3A%2F%2Fexample.org%2Ffirst'
    const unwrappers = [handWrittenFallbackUnwrapper, exampleSegmentUnwrapper]
    const expected = 'https://example.org/first'

    unwrapUrl(value, unwrappers)

    expect(unwrapUrl(value, unwrappers)).toBe(expected)
  })

  it('should run an unregistered unwrapper listed after a path unwrapper on its path', () => {
    const value = 'https://redirect.example.com/go.php?fallback=https%3A%2F%2Fexample.org%2Fpost'
    const unwrappers = [exampleSegmentUnwrapper, handWrittenFallbackUnwrapper]
    const expected = 'https://example.org/post'

    unwrapUrl(value, unwrappers)

    expect(unwrapUrl(value, unwrappers)).toBe(expected)
  })

  it('should keep list order on a registered host whose path a path unwrapper claims', () => {
    const value =
      'https://redirect.example.com/go.php?target=https%3A%2F%2Fexample.org%2Ffirst&fallback=https%3A%2F%2Fexample.org%2Fsecond'
    const unwrappers = [exampleSegmentUnwrapper, exampleFallbackUnwrapper]
    const expected = 'https://example.org/first'

    unwrapUrl(value, unwrappers)

    expect(unwrapUrl(value, unwrappers)).toBe(expected)
  })

  it('should run a path unwrapper on a session-id path once its list is indexed', () => {
    const value =
      'https://forum.example.org/go.php;jsessionid=A1B2C3?target=https%3A%2F%2Fexample.com%2Fpost'
    const unwrappers = [exampleHostUnwrapper, exampleSegmentUnwrapper]
    const expected = 'https://example.com/post'

    unwrapUrl(value, unwrappers)

    expect(unwrapUrl(value, unwrappers)).toBe(expected)
  })

  it('should keep list order on a registered domain whose path a path unwrapper claims', () => {
    const value =
      'https://news.example.com/go.php?target=https%3A%2F%2Fexample.org%2Fsecond&fallback=https%3A%2F%2Fexample.org%2Ffirst'
    const unwrappers = [exampleDomainUnwrapper, exampleSegmentUnwrapper]
    const expected = 'https://example.org/first'

    unwrapUrl(value, unwrappers)

    expect(unwrapUrl(value, unwrappers)).toBe(expected)
  })

  it('should run a host unwrapper on the www. form of its host once its list is indexed', () => {
    const value = 'https://www.redirect.example.com/?target=https%3A%2F%2Fexample.org%2Fpost'
    const unwrappers = [exampleDomainUnwrapper, exampleUnwrapper]
    const expected = 'https://example.org/post'

    unwrapUrl(value, unwrappers)

    expect(unwrapUrl(value, unwrappers)).toBe(expected)
  })

  it('should run a domain unwrapper on its subdomain once its list arrives a second time', () => {
    const value = 'https://go.example.com/?fallback=https%3A%2F%2Fexample.org%2Fpost'
    const unwrappers = [exampleHostUnwrapper, exampleSubdomainUnwrapper]
    const expected = 'https://example.org/post'

    unwrapUrl(value, unwrappers)

    expect(unwrapUrl(value, unwrappers)).toBe(expected)
  })

  it('should match a host with thousands of labels against the index in linear time', () => {
    const value = `https://${'a.'.repeat(8000)}example.com/`

    expect(unwrapUrl(value)).toBeUndefined()
  })

  it('should keep list order on a host matched by a domain and an exact host', () => {
    const value =
      'https://redirect.example.com/?target=https%3A%2F%2Fexample.org%2Fsecond&fallback=https%3A%2F%2Fexample.org%2Ffirst'
    const unwrappers = [exampleDomainUnwrapper, exampleHostUnwrapper]
    const expected = 'https://example.org/first'

    unwrapUrl(value, unwrappers)

    expect(unwrapUrl(value, unwrappers)).toBe(expected)
  })

  it('should run a factory unwrapper with a regex host on a host the index lacks', () => {
    const value = 'https://go1.example.org/?fallback=https%3A%2F%2Fexample.net%2Fpost'
    const unwrappers = [
      exampleHostUnwrapper,
      createUnwrapper({
        hosts: goHostRegex,
        unwrap: (url) => {
          return getQueryParam(url, 'fallback')
        },
      }),
    ]
    const expected = 'https://example.net/post'

    unwrapUrl(value, unwrappers)

    expect(unwrapUrl(value, unwrappers)).toBe(expected)
  })

  it('should run a brand unwrapper on the brand under a two-label tld once its list is indexed', () => {
    const value = 'https://www.google.co.uk/url?q=https%3A%2F%2Fexample.com%2Fpost'
    const unwrappers = [exampleHostUnwrapper, unwrapGoogle]
    const expected = 'https://example.com/post'

    unwrapUrl(value, unwrappers)

    expect(unwrapUrl(value, unwrappers)).toBe(expected)
  })

  it('should run a brand unwrapper on the brand under a one-label tld once its list is indexed', () => {
    const value = 'https://www.google.com/url?q=https%3A%2F%2Fexample.com%2Fpost'
    const unwrappers = [exampleHostUnwrapper, unwrapGoogle]
    const expected = 'https://example.com/post'

    unwrapUrl(value, unwrappers)

    expect(unwrapUrl(value, unwrappers)).toBe(expected)
  })

  it('should skip a brand unwrapper on another host once its list arrives a second time', () => {
    const value = 'https://example.org/url?q=https%3A%2F%2Fexample.com%2Fpost'
    const unwrap = mock(unwrapGoogle)
    const unwrappers = [unwrap]
    const expected = 1

    unwrapperHosts.set(unwrap, ['google.*'])
    unwrapUrl(value, unwrappers)
    unwrapUrl(value, unwrappers)

    expect(unwrap).toHaveBeenCalledTimes(expected)
  })

  it('should skip a brand unwrapper on a host whose label only ends in the brand', () => {
    const value = 'https://notgoogle.com/url?q=https%3A%2F%2Fexample.com%2Fpost'
    const unwrap = mock(unwrapGoogle)
    const unwrappers = [unwrap]
    const expected = 1

    unwrapperHosts.set(unwrap, ['google.*'])
    unwrapUrl(value, unwrappers)
    unwrapUrl(value, unwrappers)

    expect(unwrap).toHaveBeenCalledTimes(expected)
  })

  it('should leave a url on the brand under another site once its list is indexed', () => {
    const value = 'https://google.evil.example/url?q=https%3A%2F%2Fexample.com%2Fpost'
    const unwrappers = [exampleHostUnwrapper, unwrapGoogle]

    unwrapUrl(value, unwrappers)

    expect(unwrapUrl(value, unwrappers)).toBeUndefined()
  })

  it('should unwrap with default unwrappers when none are given', () => {
    const value = 'https://www.google.com/url?q=https%3A%2F%2Fexample.com%2Fpost'
    const expected = 'https://example.com/post'

    expect(unwrapUrl(value)).toBe(expected)
  })

  it('should unwrap a wrapper whose path opens on a doubled slash', () => {
    const value = 'https://www.linkedin.com//safety/go?url=https%3A%2F%2Fexample.com%2Fpost'
    const expected = 'https://example.com/post'

    expect(unwrapUrl(value)).toBe(expected)
  })

  it('should unwrap a wrapper with a doubled slash inside its path', () => {
    const value = 'https://www.linkedin.com/safety//go?url=https%3A%2F%2Fexample.com%2Fpost'
    const expected = 'https://example.com/post'

    expect(unwrapUrl(value)).toBe(expected)
  })

  it('should keep a doubled slash in the path of the target', () => {
    const value = 'https://www.linkedin.com/safety/go?url=https%3A%2F%2Fexample.com%2Fa%2F%2Fpost'
    const expected = 'https://example.com/a//post'

    expect(unwrapUrl(value)).toBe(expected)
  })

  it('should unwrap a wrapper with a doubled slash that carries its target in the path', () => {
    const value = 'https://web.archive.org//web/20240101120000/https://example.com/page'
    const expected = 'https://example.com/page'

    expect(unwrapUrl(value, [unwrapWebArchive])).toBe(expected)
  })

  it('should unwrap a wrapper whose query separators are escaped once', () => {
    const value =
      'https://cdn.embedly.com/widgets/media.html?type=text%2Fhtml&amp;key=8ee8a2e6a8cc47aab1a5ee67f9a178e0&amp;src=https%3A%2F%2Fvideo.example.com%2Fembed%2FSU4fj_aEMVw'
    const expected = 'https://video.example.com/embed/SU4fj_aEMVw'

    expect(unwrapUrl(value, [unwrapEmbedly])).toBe(expected)
  })

  it('should unwrap a wrapper whose query separators are escaped twice', () => {
    const value =
      'https://cdn.embedly.com/widgets/media.html?type=text%2Fhtml&amp;amp;src=https%3A%2F%2Fvideo.example.com%2Fembed%2FSU4fj_aEMVw'
    const expected = 'https://video.example.com/embed/SU4fj_aEMVw'

    expect(unwrapUrl(value, [unwrapEmbedly])).toBe(expected)
  })

  it('should unwrap a wrapper whose query separators are a percent-encoded entity', () => {
    const value =
      'https://cdn.embedly.com/widgets/media.html?type=text%2Fhtml&%23038;src=https%3A%2F%2Fvideo.example.com%2Fembed%2FSU4fj_aEMVw'
    const expected = 'https://video.example.com/embed/SU4fj_aEMVw'

    expect(unwrapUrl(value, [unwrapEmbedly])).toBe(expected)
  })

  it('should return the target in the URL Standard serialization', () => {
    const value = 'https://redirect.example.com/?target=https%3A%2F%2FEXAMPLE.com%2Fpost'
    const expected = 'https://example.com/post'

    expect(unwrapUrl(value, [exampleUnwrapper])).toBe(expected)
  })

  it('should return undefined when no unwrapper matches', () => {
    const value = 'https://example.com/post'

    expect(unwrapUrl(value, [exampleUnwrapper])).toBeUndefined()
  })

  it('should return undefined for an empty unwrapper list', () => {
    const value = 'https://redirect.example.com/?target=https%3A%2F%2Fexample.com'

    expect(unwrapUrl(value, [])).toBeUndefined()
  })

  it('should return undefined when the input is not a valid URL', () => {
    expect(unwrapUrl('not a url', [exampleUnwrapper])).toBeUndefined()
  })

  it('should repair a target with a single slash after the scheme', () => {
    const value = 'https://redirect.example.com/?target=https%3A%2Fexample.com%2Fpost'
    const expected = 'https://example.com/post'

    expect(unwrapUrl(value, [exampleUnwrapper])).toBe(expected)
  })

  it('should give a protocol-relative target the https scheme', () => {
    const value = 'https://redirect.example.com/?target=%2F%2Fexample.com%2Fembed.html'
    const expected = 'https://example.com/embed.html'

    expect(unwrapUrl(value, [exampleUnwrapper])).toBe(expected)
  })

  it('should give a protocol-relative target of an http wrapper the https scheme', () => {
    const value = 'http://redirect.example.com/?target=%2F%2Fexample.com%2Fembed.html'
    const expected = 'https://example.com/embed.html'

    expect(unwrapUrl(value, [exampleUnwrapper])).toBe(expected)
  })

  it('should give a target without a scheme the https scheme', () => {
    const value =
      'https://redirect.example.com/?target=www%2Eexample%2Ecom%2Fdominican-republic%2Fd32-ttd'
    const expected = 'https://www.example.com/dominican-republic/d32-ttd'

    expect(unwrapUrl(value, [exampleUnwrapper])).toBe(expected)
  })

  it('should give a bare host target the https scheme', () => {
    const value = 'https://redirect.example.com/?target=example.com'
    const expected = 'https://example.com/'

    expect(unwrapUrl(value, [exampleUnwrapper])).toBe(expected)
  })

  it('should give a bare host target with a port the https scheme', () => {
    const value = 'https://redirect.example.com/?target=example.com%3A8080%2Fpost'
    const expected = 'https://example.com:8080/post'

    expect(unwrapUrl(value, [exampleUnwrapper])).toBe(expected)
  })

  it('should return undefined for a target with a reverse-DNS app scheme', () => {
    const value = 'https://redirect.example.com/?target=com.example.app%3A%2F%2Fopen%2Fpost'

    expect(unwrapUrl(value, [exampleUnwrapper])).toBeUndefined()
  })

  it('should return undefined for a target without a scheme or a dotted host', () => {
    const value = 'https://redirect.example.com/?target=relative%2Fpath'

    expect(unwrapUrl(value, [exampleUnwrapper])).toBeUndefined()
  })

  it('should return undefined for a target naming another scheme', () => {
    const value = 'https://redirect.example.com/?target=mailto%3Aname%40example.com'

    expect(unwrapUrl(value, [exampleUnwrapper])).toBeUndefined()
  })

  it('should drop the space between a prefixed scheme and the target', () => {
    const value =
      'https://redirect.example.com/?target=http%3A%2F%2F%2520www.instagram.com%2Fiankoniak%2F'

    expect(unwrapUrl(value, [exampleUnwrapper])).toBe('http://www.instagram.com/iankoniak/')
  })

  it('should drop a prefixed scheme and the space before the scheme of the target', () => {
    const value =
      'https://redirect.example.com/?target=http%3A%2F%2F+https%3A%2F%2Fgive.example.org%2F'

    expect(unwrapUrl(value, [exampleUnwrapper])).toBe('https://give.example.org/')
  })

  it('should drop a no-break space after a prefixed scheme', () => {
    const value =
      'https://redirect.example.com/?target=http%3A%2F%2F%C2%A0https%3A%2F%2Fwww.example.com%2F'

    expect(unwrapUrl(value, [exampleUnwrapper])).toBe('https://www.example.com/')
  })

  it('should repair a scheme typo in the target before the http check', () => {
    const value =
      'https://redirect.example.com/?target=hthttps%3A%2F%2Faudiomack.com%2Fcharles-menut%2Fsong%2Fross-wilson'

    expect(unwrapUrl(value, [exampleUnwrapper])).toBe(
      'https://audiomack.com/charles-menut/song/ross-wilson',
    )
  })

  it('should trim a no-break space after the target', () => {
    const value = 'https://redirect.example.com/?target=http%3A%2F%2Fwww.example.com%C2%A0%C2%A0'
    const expected = 'http://www.example.com/'

    expect(unwrapUrl(value, [exampleUnwrapper])).toBe(expected)
  })

  it('should return undefined for a target opening with three slashes', () => {
    const value = 'https://redirect.example.com/?target=%2F%2F%2Fexample.com%2Fpost'

    expect(unwrapUrl(value, [exampleUnwrapper])).toBeUndefined()
  })

  it('should return undefined for a root-relative target', () => {
    const value = 'https://redirect.example.com/?target=%2Frelative%2Fpath'

    expect(unwrapUrl(value, [exampleUnwrapper])).toBeUndefined()
  })

  it('should trim whitespace around the target', () => {
    const value = 'https://redirect.example.com/?target=%20https%3A%2F%2Fexample.com%2Fpost%0A'
    const expected = 'https://example.com/post'

    expect(unwrapUrl(value, [exampleUnwrapper])).toBe(expected)
  })

  it('should return undefined for a target with a control character', () => {
    const value = 'https://redirect.example.com/?target=https%3A%2F%2Fexample.com%2Fa%0D%0Ab'

    expect(unwrapUrl(value, [exampleUnwrapper])).toBeUndefined()
  })

  it('should return undefined for a target with no scheme and a control character', () => {
    const value = 'https://redirect.example.com/?target=%2F%2Fexample.com%2Fa%0D%0Ab'

    expect(unwrapUrl(value, [exampleUnwrapper])).toBeUndefined()
  })

  it('should drop a line feed entity inside a target', () => {
    const value =
      'https://redirect.example.com/?target=https%3A%2F%2Fexample.com%2Fuploads%26%2310%3B2011%2Fphoto.jpg'
    const expected = 'https://example.com/uploads2011/photo.jpg'

    expect(unwrapUrl(value, [exampleUnwrapper])).toBe(expected)
  })

  it('should drop a line feed entity inside a path target', () => {
    const value = 'https://redirect.example.com/?fallback=%2Fuploads%26%2310%3B2011%2Fphoto.jpg'
    const expected = 'https://redirect.example.com/uploads2011/photo.jpg'

    expect(unwrapUrl(value, [handWrittenFallbackUnwrapper])).toBe(expected)
  })

  it('should keep a legacy-charset escape in the target as written', () => {
    const value = 'https://redirect.example.com/?target=https%3A%2F%2Fexample.com%2F%A4%A2'

    expect(unwrapUrl(value, [exampleUnwrapper])).toBe('https://example.com/%A4%A2')
  })

  it('should keep a legacy-charset byte of a base64 target as an escape', () => {
    const value = 'https://base64.example.com/?u=aHR0cHM6Ly9leGFtcGxlLmNvbS%2Bkog%3D%3D'

    expect(unwrapUrl(value, [base64Unwrapper])).toBe('https://example.com/%A4%A2')
  })

  it('should skip a javascript: target', () => {
    const value = 'https://l.facebook.com/l.php?u=javascript:alert(1)'

    expect(unwrapUrl(value)).toBeUndefined()
  })

  it('should skip a data: target', () => {
    const value = 'https://www.google.com/url?q=data:text/html,%3Cscript%3E%3C/script%3E'

    expect(unwrapUrl(value)).toBeUndefined()
  })

  it('should skip a target that is not a URL', () => {
    const value = 'https://www.google.com/url?q=hello+world'

    expect(unwrapUrl(value)).toBeUndefined()
  })

  it('should fall through to the next unwrapper when a target is not http', () => {
    const value =
      'https://redirect.example.com/?target=javascript:alert(1)&fallback=https://example.com/post'
    const expected = 'https://example.com/post'

    expect(unwrapUrl(value, [exampleUnwrapper, exampleFallbackUnwrapper])).toBe(expected)
  })

  it('should fall through to the next unwrapper when a target is ftp', () => {
    const value =
      'https://redirect.example.com/?target=ftp://example.org/file&fallback=https://example.com/post'
    const expected = 'https://example.com/post'

    expect(unwrapUrl(value, [exampleUnwrapper, exampleFallbackUnwrapper])).toBe(expected)
  })

  it('should fall through to the next unwrapper when a target has no usable host', () => {
    const value =
      'https://redirect.example.com/?target=https://www.&fallback=https://example.com/post'
    const expected = 'https://example.com/post'

    expect(unwrapUrl(value, [exampleUnwrapper, exampleFallbackUnwrapper])).toBe(expected)
  })
})

describe('stripTrackingParams', () => {
  it('should remove matching params', () => {
    const value = 'https://example.com/post?utm_source=feed&id=42'
    const expected = 'https://example.com/post?id=42'

    expect(stripTrackingParams(value, ['utm_source'])).toBe(expected)
  })

  it('should read the first name after a doubled question mark', () => {
    const value = 'https://example.com/post??utm_source=feed&id=42'
    const expected = 'https://example.com/post?id=42'

    expect(stripTrackingParams(value, ['utm_source'])).toBe(expected)
  })

  it('should keep a doubled question mark when no param is stripped', () => {
    const value = 'https://example.com/post??ref=feed&id=42'

    expect(stripTrackingParams(value, ['utm_source'])).toBe(value)
  })

  it('should remove multiple matching params at once', () => {
    const value = 'https://example.com/post?utm_source=feed&utm_medium=email&id=42'
    const expected = 'https://example.com/post?id=42'

    expect(stripTrackingParams(value, ['utm_source', 'utm_medium'])).toBe(expected)
  })

  it('should remove default params when none are given', () => {
    const value = 'https://example.com/post?fbclid=abc&id=42'
    const expected = 'https://example.com/post?id=42'

    expect(stripTrackingParams(value)).toBe(expected)
  })

  it('should match param names case-insensitively', () => {
    const value = 'https://example.com/post?UTM_Source=feed&id=42'
    const expected = 'https://example.com/post?id=42'

    expect(stripTrackingParams(value, ['utm_source'])).toBe(expected)
  })

  it('should remove the query separator when all params are stripped', () => {
    const value = 'https://example.com/post?utm_source=feed'
    const expected = 'https://example.com/post'

    expect(stripTrackingParams(value, ['utm_source'])).toBe(expected)
  })

  it('should preserve the fragment', () => {
    const value = 'https://example.com/post?utm_source=feed#section'
    const expected = 'https://example.com/post#section'

    expect(stripTrackingParams(value, ['utm_source'])).toBe(expected)
  })

  it('should return a serialized URL unchanged when nothing matches', () => {
    const value = 'https://example.com/post?id=42'

    expect(stripTrackingParams(value, ['utm_source'])).toBe(value)
  })

  it('should serialize the URL when nothing matches', () => {
    const value = 'https://EXAMPLE.com/post?id=42'
    const expected = 'https://example.com/post?id=42'

    expect(stripTrackingParams(value, ['utm_source'])).toBe(expected)
  })

  it('should return the input unchanged for an empty param list', () => {
    const value = 'https://example.com/post?utm_source=feed'

    expect(stripTrackingParams(value, [])).toBe(value)
  })

  it('should return the input unchanged when there is no query', () => {
    const value = 'https://example.com/post'

    expect(stripTrackingParams(value, ['utm_source'])).toBe(value)
  })

  it('should return the input unchanged when it is not a valid URL', () => {
    expect(stripTrackingParams('not a url')).toBe('not a url')
  })

  it('should return a mailto link with a tracking param as given', () => {
    const value = 'mailto:jane@example.com?subject=Re: Post&fbclid=abc'

    expect(stripTrackingParams(value)).toBe(value)
  })

  it('should remove params matching default patterns', () => {
    const value = 'https://example.com/post?hsa_id=abc123&id=42'
    const expected = 'https://example.com/post?id=42'

    expect(stripTrackingParams(value)).toBe(expected)
  })

  it('should match patterns against lowercased names', () => {
    const value = 'https://example.com/post?HSA_ID=abc123&id=42'
    const expected = 'https://example.com/post?id=42'

    expect(stripTrackingParams(value)).toBe(expected)
  })

  it('should accept regex entries in a custom list', () => {
    const value = 'https://example.com/post?session_a=1&session_b=2&id=42'
    const expected = 'https://example.com/post?id=42'

    expect(stripTrackingParams(value, [sessionParamRegex])).toBe(expected)
  })

  it('should accept mixed literal and regex entries', () => {
    const value = 'https://example.com/post?fbclid=abc&utm_extra=1&id=42'
    const expected = 'https://example.com/post?id=42'

    expect(stripTrackingParams(value, ['fbclid', utmFamilyRegex])).toBe(expected)
  })

  it('should keep campaign tags by default', () => {
    const value = 'https://example.com/post?utm_source=feed&utm_medium=rss'

    expect(stripTrackingParams(value)).toBe(value)
  })

  it('should keep affiliate params by default', () => {
    const value = 'https://example.com/product?awc=12345_1700000000_abc'

    expect(stripTrackingParams(value)).toBe(value)
  })

  it('should strip utm_cid by default, which carries a client id', () => {
    const value = 'https://example.com/post?utm_source=feed&utm_cid=1234.5678'
    const expected = 'https://example.com/post?utm_source=feed'

    expect(stripTrackingParams(value)).toBe(expected)
  })

  it('should strip campaign tags when campaignParams is added to the defaults', () => {
    const value = 'https://example.com/post?utm_source=feed&id=42'
    const expected = 'https://example.com/post?id=42'

    expect(stripTrackingParams(value, [...defaultTrackingParams, ...campaignParams])).toBe(expected)
  })

  it('should keep campaign_id when campaignParams is added, which picks an ad or a donation page', () => {
    const value = 'https://net2503.go2cloud.org/aff_ad?campaign_id=701&aff_id=1019&format=iframe'

    expect(stripTrackingParams(value, [...defaultTrackingParams, ...campaignParams])).toBe(value)
  })

  it('should keep cid, which carries functional IDs', () => {
    const value = 'https://www.google.com/maps?cid=1234567890'

    expect(stripTrackingParams(value)).toBe(value)
  })

  it('should not match anchored patterns inside longer names', () => {
    const value = 'https://example.com/post?xhsa_kwy=1'

    expect(stripTrackingParams(value)).toBe(value)
  })

  it('should keep a valueless param as written', () => {
    const value = 'https://example.com/post?flag&fbclid=abc'
    const expected = 'https://example.com/post?flag'

    expect(stripTrackingParams(value)).toBe(expected)
  })

  it('should drop an empty pair along with a stripped param', () => {
    const value = 'https://example.com/post?a=1&&fbclid=abc'
    const expected = 'https://example.com/post?a=1'

    expect(stripTrackingParams(value)).toBe(expected)
  })

  it('should keep an empty pair when nothing is stripped', () => {
    const value = 'https://example.com/post?a=1&&b=2'
    const expected = 'https://example.com/post?a=1&&b=2'

    expect(stripTrackingParams(value)).toBe(expected)
  })

  it('should keep the encoding of the remaining params', () => {
    const value = 'https://example.com/get?file=my%20doc.pdf&q=a+b&fbclid=abc'
    const expected = 'https://example.com/get?file=my%20doc.pdf&q=a+b'

    expect(stripTrackingParams(value)).toBe(expected)
  })

  it('should keep semicolon-separated values as written', () => {
    const value = 'https://example.com/post?a=1;b=2&fbclid=abc'
    const expected = 'https://example.com/post?a=1;b=2'

    expect(stripTrackingParams(value)).toBe(expected)
  })

  it('should match encoded param names', () => {
    const value = 'https://example.com/post?fb%5Fsource=feed&id=42'
    const expected = 'https://example.com/post?id=42'

    expect(stripTrackingParams(value)).toBe(expected)
  })

  it('should keep the fragment', () => {
    const value = 'https://example.com/post?fbclid=abc#section'
    const expected = 'https://example.com/post#section'

    expect(stripTrackingParams(value)).toBe(expected)
  })

  it('should strip on every call with a global regex', () => {
    const value = 'https://example.com/post?session_a=1'
    const params = [/^session_[a-z]$/g]
    const expected = 'https://example.com/post'

    expect(stripTrackingParams(value, params)).toBe(expected)
    expect(stripTrackingParams(value, params)).toBe(expected)
  })
})

describe('purifyUrl', () => {
  it('should unwrap and strip tracking params with defaults', () => {
    const value = 'https://www.google.com/url?q=https%3A%2F%2Fexample.com%2Fpost%3Ffbclid%3Dabc'
    const expected = 'https://example.com/post'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should strip default tracking params without unwrapping', () => {
    const value = 'https://example.com/post?fbclid=abc&gclid=abc&id=42'
    const expected = 'https://example.com/post?id=42'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should unwrap with custom unwrappers and strip tracking params', () => {
    const target = 'https://example.com/post?fbclid=abc&id=42'
    const value = `https://redirect.example.com/?target=${encodeURIComponent(target)}`
    const options = { unwrappers: [exampleUnwrapper] }
    const expected = 'https://example.com/post?id=42'

    expect(purifyUrl(value, options)).toBe(expected)
  })

  it.each(junkHostLinks)('should repair the target of %s behind https', (value) => {
    const options = { unwrappers: [unwrapChartable, unwrapOp3, exampleUnwrapper] }
    const expected = 'https://www.example.com/ep.mp3'

    expect(purifyUrl(value, options)).toBe(expected)
  })

  it('should unwrap nested wrappers up to the depth limit', () => {
    const target = 'https://example.com/post'
    const inner = `https://redirect.example.com/?target=${encodeURIComponent(target)}`
    const value = `https://outer.example.com/?url=${encodeURIComponent(inner)}`
    const options = { unwrappers: [exampleUnwrapper, nestedUnwrapper] }

    expect(purifyUrl(value, options)).toBe(target)
  })

  it('should unwrap a nested wrapper whose query separators are escaped twice', () => {
    const value =
      'https://www.google.com/url?q=https%3A%2F%2Fcdn.embedly.com%2Fwidgets%2Fmedia.html%3Ftype%3Dtext%252Fhtml%26amp%3Bamp%3Bsrc%3Dhttps%253A%252F%252Fvideo.example.com%252Fembed%252FSU4fj_aEMVw'
    const expected = 'https://video.example.com/embed/SU4fj_aEMVw'

    expect(purifyUrl(value, { unwrappers: [unwrapGoogle, unwrapEmbedly] })).toBe(expected)
  })

  it('should unwrap a chain twelve wrappers deep by default', () => {
    const target = 'https://traffic.example.com/episode.mp3'
    let value = target

    for (let hop = 0; hop < 12; hop++) {
      value =
        hop % 2 === 0
          ? `https://redirect.example.com/?target=${encodeURIComponent(value)}`
          : `https://outer.example.com/?url=${encodeURIComponent(value)}`
    }

    const options = { unwrappers: [exampleUnwrapper, nestedUnwrapper] }

    expect(purifyUrl(value, options)).toBe(target)
  })

  // Tumblr nests the two: the signed t.umblr.com redirect wraps an href.li referrer
  // stripper, so a single pass would still leave a redirector.
  it('should unwrap a t.umblr.com redirect wrapping an href.li one', () => {
    const target = 'https://example.com/post'
    const inner = `https://href.li/?${target}`
    const value = `https://t.umblr.com/redirect?z=${encodeURIComponent(inner)}&t=signature`

    expect(purifyUrl(value)).toBe(target)
  })

  // Zhihu wraps every outbound link in a post body, not just cards, so the redirector
  // reaches feeds on ordinary anchors.
  it('should unwrap a link.zhihu.com redirect', () => {
    const target = 'https://example.com/'
    const value = `https://link.zhihu.com/?target=${encodeURIComponent(target)}`

    expect(purifyUrl(value)).toBe(target)
  })

  it('should unwrap an anonym.to redirect', () => {
    const target = 'https://example.com/post'
    const value = `https://anonym.to/?${target}`

    expect(purifyUrl(value)).toBe(target)
  })

  it('should unwrap a deviantart outgoing redirect', () => {
    const target = 'https://example.com/post'
    const value = `https://www.deviantart.com/someuser/outgoing?${target}`

    expect(purifyUrl(value)).toBe(target)
  })

  it('should return an anonym.to URL without a target unchanged', () => {
    const value = 'https://anonym.to/'

    expect(purifyUrl(value)).toBe(value)
  })

  it('should return a deviantart outgoing URL without a target unchanged', () => {
    const value = 'https://www.deviantart.com/someuser/outgoing'

    expect(purifyUrl(value)).toBe(value)
  })

  it('should keep the target fragment through an anonym.to redirect', () => {
    const target = 'https://example.com/post#section'
    const value = `https://anonym.to/?${target}`

    expect(purifyUrl(value)).toBe(target)
  })

  it('should keep the target fragment through a deviantart outgoing redirect', () => {
    const target = 'https://example.com/post#section'
    const value = `https://www.deviantart.com/someuser/outgoing?${target}`

    expect(purifyUrl(value)).toBe(target)
  })

  it('should not unwrap an outgoing path on a host that only ends with deviantart.com', () => {
    const value = 'https://evildeviantart.com/someuser/outgoing?https://example.com/post'

    expect(purifyUrl(value)).toBe(value)
  })

  it('should unwrap a Naver cc.loginfra redirect', () => {
    const target = 'https://example.com/post'
    const value = `https://cc.loginfra.com/cc?a=post.click&u=${encodeURIComponent(target)}`

    expect(purifyUrl(value)).toBe(target)
  })

  it('should unwrap a link.csdn.net redirect', () => {
    const target = 'https://example.com/post'
    const value = `https://link.csdn.net/?target=${encodeURIComponent(target)}`

    expect(purifyUrl(value)).toBe(target)
  })

  it('should stop unwrapping at maxUnwrapDepth', () => {
    const target = 'https://example.com/post'
    const inner = `https://redirect.example.com/?target=${encodeURIComponent(target)}`
    const value = `https://outer.example.com/?url=${encodeURIComponent(inner)}`
    const options = {
      unwrappers: [exampleUnwrapper, nestedUnwrapper],
      maxUnwrapDepth: 1,
    }

    expect(purifyUrl(value, options)).toBe(inner)
  })

  it('should not unwrap when maxUnwrapDepth is zero', () => {
    const target = 'https://example.com/post'
    const value = `https://redirect.example.com/?target=${encodeURIComponent(target)}&fbclid=abc`
    const options = {
      unwrappers: [exampleUnwrapper],
      maxUnwrapDepth: 0,
    }
    const expected = 'https://redirect.example.com/?target=https%3A%2F%2Fexample.com%2Fpost'

    expect(purifyUrl(value, options)).toBe(expected)
  })

  it('should return the unwrapped target as-is when nothing is stripped', () => {
    const target = 'https://example.com/post'
    const value = `https://redirect.example.com/?target=${encodeURIComponent(target)}`
    const options = { unwrappers: [exampleUnwrapper] }

    expect(purifyUrl(value, options)).toBe(target)
  })

  it('should respect a custom tracking param list', () => {
    const value = 'https://example.com/post?session=abc&utm_source=feed'
    const options = { trackingParams: ['session'] }
    const expected = 'https://example.com/post?utm_source=feed'

    expect(purifyUrl(value, options)).toBe(expected)
  })

  it('should keep the wrapper when the unwrapped target is not a valid URL', () => {
    const value = 'https://redirect.example.com/?target=not-a-url'
    const options = { unwrappers: [exampleUnwrapper] }

    expect(purifyUrl(value, options)).toBe(value)
  })

  it('should return a serialized URL unchanged when nothing applies', () => {
    const value = 'https://example.com/post?id=42'

    expect(purifyUrl(value)).toBe(value)
  })

  it('should return the input unchanged when it is not a valid URL', () => {
    expect(purifyUrl('not a url')).toBe('not a url')
  })

  it('should return a mailto link with a tracking param as given', () => {
    const value = 'mailto:jane@example.com?subject=Re: Post&fbclid=abc'

    expect(purifyUrl(value)).toBe(value)
  })

  it('should return a mailto link with spaces around it as given', () => {
    const value = ' mailto:jane@example.com '

    expect(purifyUrl(value)).toBe(value)
  })

  it('should unwrap a target a stripped param uncovers', () => {
    const value = 'https://href.li/?fbclid=abc&https://example.com/post'
    const expected = 'https://example.com/post'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should strip the params of a target a stripped param uncovers', () => {
    const value = 'https://href.li/?fbclid=abc&https://example.com/post?id=1&fbclid=def'
    const expected = 'https://example.com/post?id=1'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should strip the params of an encoded target a stripped param uncovers', () => {
    const value =
      'https://href.li/?fbclid=abc&https%3A%2F%2Fexample.com%2Fpost%3Fid%3D1%26fbclid%3Ddef'
    const expected = 'https://example.com/post?id=1'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should not unwrap a target a stripped param uncovers past maxUnwrapDepth', () => {
    const value = 'https://href.li/?fbclid=abc&https://example.com/post'
    const expected = 'https://href.li/?https://example.com/post'

    expect(purifyUrl(value, { maxUnwrapDepth: 0 })).toBe(expected)
  })

  it('should lowercase the host', () => {
    const value = 'https://EXAMPLE.com/post'
    const expected = 'https://example.com/post'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should drop the default port', () => {
    const value = 'https://example.com:443/post'
    const expected = 'https://example.com/post'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should resolve dot segments in the path', () => {
    const value = 'https://example.com/archive/../post'
    const expected = 'https://example.com/post'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should return an IDN host in Punycode', () => {
    const value = 'https://bücher.example/post'
    const expected = 'https://xn--bcher-kva.example/post'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should serialize the unwrapped target when nothing is stripped', () => {
    const value = 'https://redirect.example.com/?target=https%3A%2F%2Fexample.com%3A443%2Fpost'
    const options = { unwrappers: [exampleUnwrapper] }
    const expected = 'https://example.com/post'

    expect(purifyUrl(value, options)).toBe(expected)
  })

  it('should keep the query encoding as written when nothing is stripped', () => {
    const value = 'https://example.com/get?file=my%20doc.pdf&q=a+b'

    expect(purifyUrl(value)).toBe(value)
  })

  it('should keep a valueless param as written when nothing is stripped', () => {
    const value = 'https://example.com/post?flag'

    expect(purifyUrl(value)).toBe(value)
  })

  it('should keep semicolon-separated values as written when nothing is stripped', () => {
    const value = 'https://example.com/post?a=1;b=2'

    expect(purifyUrl(value)).toBe(value)
  })

  it('should return the wrapper unchanged when its target is javascript:', () => {
    const value = 'https://anonym.to/?javascript:alert(1)'

    expect(purifyUrl(value)).toBe(value)
  })

  it('should handle empty strings', () => {
    expect(purifyUrl('')).toBe('')
  })
})

describe('purifyUrl with a legacy-charset target', () => {
  const legacyUnwrapper = createQueryUnwrapper({
    hosts: 'redirect.example.com',
    params: ['target'],
  })

  it('should keep the bytes of a base64 target and strip its tracking params', () => {
    const value = 'https://base64.example.com/?u=aHR0cHM6Ly9leGFtcGxlLmNvbS%2BkP2ZiY2xpZD1hYmM%3D'

    expect(purifyUrl(value, { unwrappers: [base64Unwrapper] })).toBe('https://example.com/%A4')
  })

  it('should keep the bytes of a base64 target reached through another wrapper', () => {
    const value =
      'https://outer.example.com/?url=https%3A%2F%2Fbase64.example.com%2F%3Fu%3DaHR0cHM6Ly9leGFtcGxlLmNvbS%252Bk'

    expect(purifyUrl(value, { unwrappers: [nestedUnwrapper, base64Unwrapper] })).toBe(
      'https://example.com/%A4',
    )
  })

  it('should keep a legacy-charset escape in a percent-encoded target as written', () => {
    const value =
      'https://redirect.example.com/?target=https://defense.example.net/v3/__https:/example.org/news/__;tail%%EDITOR'
    const expected = 'https://defense.example.net/v3/__https:/example.org/news/__;tail%%EDITOR'

    expect(purifyUrl(value, { unwrappers: [legacyUnwrapper] })).toBe(expected)
  })

  it('should keep a replacement character the target carries as written', () => {
    const value =
      'https://redirect.example.com/?target=https%3A%2F%2Fexample.com%2Fpage%EF%BF%BD%3Ffbclid%3Dabc'

    expect(purifyUrl(value, { unwrappers: [legacyUnwrapper] })).toBe(
      'https://example.com/page%EF%BF%BD',
    )
  })
})

describe('purifyUrl with a malformed target', () => {
  it('should unwrap a target that is an IPv4 address with no scheme', () => {
    const value = 'https://redirect.example.com/?target=192.0.2.1:8080/post'
    const expected = 'https://192.0.2.1:8080/post'

    expect(purifyUrl(value, { unwrappers: [exampleUnwrapper] })).toBe(expected)
  })

  it('should unwrap a target that is an IPv4 address after a space', () => {
    const value = 'https://redirect.example.com/?target=%20192.0.2.1/post'
    const expected = 'https://192.0.2.1/post'

    expect(purifyUrl(value, { unwrappers: [exampleUnwrapper] })).toBe(expected)
  })

  it('should unwrap a target that is an IPv4 address after an encoded space', () => {
    const value = 'https://href.li/?%20192.0.2.1/post'
    const expected = 'https://192.0.2.1/post'

    expect(purifyUrl(value, { unwrappers: [unwrapHrefLi] })).toBe(expected)
  })

  it('should keep the wrapper of a target that is a date after an encoded space', () => {
    const value = 'https://href.li/?%2005.10.2025'

    expect(purifyUrl(value, { unwrappers: [unwrapHrefLi] })).toBe(value)
  })

  it('should unwrap a target repairUrlFn turns into an IPv4 address', () => {
    const value = 'https://redirect.example.com/?target=192[.]0[.]2[.]1/post'
    const expected = 'https://192.0.2.1/post'
    const refangUrlFn: RepairUrlFn = (url) => url.replaceAll('[.]', '.')

    expect(purifyUrl(value, { unwrappers: [exampleUnwrapper], repairUrlFn: refangUrlFn })).toBe(
      expected,
    )
  })

  it('should keep the host repairUrlFn gives a target with no scheme', () => {
    const value = 'https://redirect.example.com/?target=www.old.example.com/post'
    const expected = 'https://www.new.example.com/post'
    const renameHostFn: RepairUrlFn = (url) => {
      return url.startsWith('www.old.') ? url.replace('www.old.', 'www.new.') : url
    }

    expect(purifyUrl(value, { unwrappers: [exampleUnwrapper], repairUrlFn: renameHostFn })).toBe(
      expected,
    )
  })

  it('should keep the wrapper when repairUrlFn returns nothing for a target with no scheme', () => {
    const value = 'https://redirect.example.com/?target=www.example.com/post'
    const repairUrlFn = () => {}

    // @ts-expect-error: A caller outside TypeScript can pass a hook that forgets its return.
    expect(purifyUrl(value, { unwrappers: [exampleUnwrapper], repairUrlFn })).toBe(value)
  })

  it('should keep the wrapper of a target that is a date', () => {
    const value = 'https://redirect.example.com/?target=05.10.2025'

    expect(purifyUrl(value, { unwrappers: [exampleUnwrapper] })).toBe(value)
  })

  it('should repair a target copied as-is from the query that holds an entity', () => {
    const value = 'https://href.li/?https://example.com/?q=&lt;b'
    const expected = 'https://example.com/?q=%3Cb'

    expect(purifyUrl(value, { unwrappers: [unwrapHrefLi] })).toBe(expected)
  })

  it('should repair a target copied as-is from the query that holds escaped slashes', () => {
    const value = String.raw`https://href.li/?https:\/\/example.com\/x`
    const expected = 'https://example.com/x'

    expect(purifyUrl(value, { unwrappers: [unwrapHrefLi] })).toBe(expected)
  })

  const singleSlashUnwrapper: UrlUnwrapper = (url) => {
    if (url.hostname !== 'defense.example.net') {
      return
    }

    return url.pathname.slice('/v3/__'.length).split('__;')[0]
  }

  it('should keep the wrapper when the target has no host', () => {
    const value = 'https://redirect.example.com/?target=https://'

    expect(purifyUrl(value, { unwrappers: [exampleUnwrapper] })).toBe(value)
  })

  it('should fall through to the next unwrapper when a target has no usable host', () => {
    const value =
      'https://redirect.example.com/?target=https://www.&fallback=https://example.com/post'
    const options = { unwrappers: [exampleUnwrapper, exampleFallbackUnwrapper] }
    const expected = 'https://example.com/post'

    expect(purifyUrl(value, options)).toBe(expected)
  })

  it('should keep the wrapper when the target is an s3 url behind an https scheme', () => {
    const value =
      'https://redirect.example.com/?target=https://s3://podcast.example.com/2026/6.8.26'

    expect(purifyUrl(value, { unwrappers: [exampleUnwrapper] })).toBe(value)
  })

  it('should keep the wrapper when the target host is a bare name', () => {
    const value = 'https://redirect.example.com/?target=http://examplecinema&source=gmail'

    expect(purifyUrl(value, { unwrappers: [exampleUnwrapper] })).toBe(value)
  })

  it('should keep the wrapper when the target host is localhost', () => {
    const value = 'https://redirect.example.com/?target=http://localhost:4000/'

    expect(purifyUrl(value, { unwrappers: [exampleUnwrapper] })).toBe(value)
  })

  it('should keep the wrapper when the target host is a bare www', () => {
    const value = 'https://redirect.example.com/?target=http%3A%2F%2Fwww'

    expect(purifyUrl(value, { unwrappers: [exampleUnwrapper] })).toBe(value)
  })

  it('should keep the wrapper when the target is cut off after www', () => {
    const value = 'https://redirect.example.com/?target=https%3A%2F%2Fwww.'

    expect(purifyUrl(value, { unwrappers: [exampleUnwrapper] })).toBe(value)
  })

  it('should keep the wrapper when the target host is an ellipsis', () => {
    const value = 'https://redirect.example.com/?target=https://...'

    expect(purifyUrl(value, { unwrappers: [exampleUnwrapper] })).toBe(value)
  })

  it('should keep the wrapper when a relative php link reads as the host', () => {
    const value =
      'https://redirect.example.com/?target=http:///lermais_materias.php?cd_materias%3D5919&source=gmail'

    expect(purifyUrl(value, { unwrappers: [exampleUnwrapper] })).toBe(value)
  })

  it('should keep the wrapper when a relative jspa link reads as the host', () => {
    const value =
      'https://redirect.example.com/?target=http:///external-link.jspa?url%3Dhttp%253A%252F%252Fexample.com%252F'

    expect(purifyUrl(value, { unwrappers: [exampleUnwrapper] })).toBe(value)
  })

  it('should keep the wrapper when a site file glued into the path reads as the host', () => {
    const value = 'https://redirect.example.com/?target=//sitemap.xml/news'

    expect(purifyUrl(value, { unwrappers: [exampleUnwrapper] })).toBe(value)
  })

  it('should keep the wrapper when a script name reads as the host', () => {
    const value = 'https://redirect.example.com/?target=https://jquery.min.js/'

    expect(purifyUrl(value, { unwrappers: [exampleUnwrapper] })).toBe(value)
  })

  it('should unwrap a target on a zip TLD', () => {
    const value = 'https://redirect.example.com/?target=https://example.zip/x'

    expect(purifyUrl(value, { unwrappers: [exampleUnwrapper] })).toBe('https://example.zip/x')
  })

  it('should unwrap a target whose host has a php label before its last', () => {
    const value = 'https://redirect.example.com/?target=https://www.php.example/manual/'

    expect(purifyUrl(value, { unwrappers: [exampleUnwrapper] })).toBe(
      'https://www.php.example/manual/',
    )
  })

  it('should unwrap a target on an IPv4 address', () => {
    const value = 'https://redirect.example.com/?target=http://192.0.2.1/x'

    expect(purifyUrl(value, { unwrappers: [exampleUnwrapper] })).toBe('http://192.0.2.1/x')
  })

  it('should unwrap a target on an IPv6 address', () => {
    const value = 'https://redirect.example.com/?target=http://[2001:db8::1]/x'

    expect(purifyUrl(value, { unwrappers: [exampleUnwrapper] })).toBe('http://[2001:db8::1]/x')
  })

  it('should unwrap a target on a dotted host', () => {
    const value = 'https://redirect.example.com/?target=https://news.example.com/x'

    expect(purifyUrl(value, { unwrappers: [exampleUnwrapper] })).toBe('https://news.example.com/x')
  })

  it('should repair a doubled scheme', () => {
    const value = 'https://redirect.example.com/?target=https%3A%2F%2Fhttps://example.com%2Fx'

    expect(purifyUrl(value, { unwrappers: [exampleUnwrapper] })).toBe('https://example.com/x')
  })

  it('should convert a feed scheme on the target', () => {
    const value = 'https://redirect.example.com/?target=feed%3Ahttps%3A%2F%2Fexample.com%2Ffeed'
    const expected = 'https://example.com/feed'

    expect(purifyUrl(value, { unwrappers: [exampleUnwrapper] })).toBe(expected)
  })

  it('should decode an html entity in the target', () => {
    const value =
      'https://redirect.example.com/?target=https%3A%2F%2Fexample.com%2F%3Fa%3D1%26amp%3Bb%3D2'
    const expected = 'https://example.com/?a=1&b=2'

    expect(purifyUrl(value, { unwrappers: [exampleUnwrapper] })).toBe(expected)
  })

  it('should repair a leading dot in the target host', () => {
    const value = 'https://redirect.example.com/?target=http://.example.com/x&source=gmail'

    expect(purifyUrl(value, { unwrappers: [exampleUnwrapper] })).toBe('http://example.com/x')
  })

  it('should repair a third slash after the scheme', () => {
    const value = 'https://redirect.example.com/?target=https:///example.com/x'

    expect(purifyUrl(value, { unwrappers: [exampleUnwrapper] })).toBe('https://example.com/x')
  })

  it('should keep the wrapper when the target holds a line break', () => {
    const value = 'https://redirect.example.com/?target=https%3A%2F%2Fexample.com%2Fa%0D%0Ab'

    expect(purifyUrl(value, { unwrappers: [exampleUnwrapper] })).toBe(value)
  })

  it('should keep the wrapper when the target holds a line separator', () => {
    const value = 'https://redirect.example.com/?target=https%3A%2F%2Fexample.com%2Fa%E2%80%A8b'

    expect(purifyUrl(value, { unwrappers: [exampleUnwrapper] })).toBe(value)
  })

  it('should keep the wrapper when the target holds a paragraph separator', () => {
    const value = 'https://redirect.example.com/?target=https%3A%2F%2Fexample.com%2Fa%E2%80%A9b'

    expect(purifyUrl(value, { unwrappers: [exampleUnwrapper] })).toBe(value)
  })

  it('should keep the wrapper when the target holds a delete character', () => {
    const value = 'https://redirect.example.com/?target=https%3A%2F%2Fexample.com%2Fa%7Fb'

    expect(purifyUrl(value, { unwrappers: [exampleUnwrapper] })).toBe(value)
  })

  it('should trim a trailing line feed from the target', () => {
    const value = 'https://redirect.example.com/?target=https%3A%2F%2Fexample.com%2Fx%0A'

    expect(purifyUrl(value, { unwrappers: [exampleUnwrapper] })).toBe('https://example.com/x')
  })

  it('should trim trailing whitespace from the target', () => {
    const value = 'https://redirect.example.com/?target=https%3A%2F%2Fexample.com%2Fx%20%20'

    expect(purifyUrl(value, { unwrappers: [exampleUnwrapper] })).toBe('https://example.com/x')
  })

  it('should repair a single slash after the scheme', () => {
    const value = 'https://redirect.example.com/?target=https:/example.com/x'

    expect(purifyUrl(value, { unwrappers: [exampleUnwrapper] })).toBe('https://example.com/x')
  })

  it('should repair a single slash after an http scheme', () => {
    const value = 'https://redirect.example.com/?target=http:/example.com/x'

    expect(purifyUrl(value, { unwrappers: [exampleUnwrapper] })).toBe('http://example.com/x')
  })

  it('should repair a single slash after an uppercase scheme', () => {
    const value = 'https://redirect.example.com/?target=HTTPS:/example.com/x'

    expect(purifyUrl(value, { unwrappers: [exampleUnwrapper] })).toBe('https://example.com/x')
  })

  it('should keep the wrapper when the target host opens with a comma', () => {
    const value = 'https://redirect.example.com/?target=https%3A%2F%2Ccexample.com%2F'

    expect(purifyUrl(value, { unwrappers: [exampleUnwrapper] })).toBe(value)
  })

  it('should drop a parenthesis closing the target host', () => {
    const value = 'https://redirect.example.com/?target=https%3A%2F%2Fwww.example.com)'
    const expected = 'https://www.example.com/'

    expect(purifyUrl(value, { unwrappers: [exampleUnwrapper] })).toBe(expected)
  })

  it('should collapse a doubled dot in the target host', () => {
    const value = 'https://redirect.example.com/?target=https%3A%2F%2Fwww..example.org%2Fevents'
    const expected = 'https://www.example.org/events'

    expect(purifyUrl(value, { unwrappers: [exampleUnwrapper] })).toBe(expected)
  })

  it('should keep the wrapper when the target host ends in an ellipsis', () => {
    const value = 'https://redirect.example.com/?target=http%3A%2F%2Fitem.example.co.j...'

    expect(purifyUrl(value, { unwrappers: [exampleUnwrapper] })).toBe(value)
  })

  it('should unwrap a target whose host label ends with a hyphen', () => {
    const value = 'https://redirect.example.com/?target=https%3A%2F%2Fok-.example.com%2Fpost'
    const expected = 'https://ok-.example.com/post'

    expect(purifyUrl(value, { unwrappers: [exampleUnwrapper] })).toBe(expected)
  })

  it('should resolve a chain whose inner target has a single slash', () => {
    const value =
      'https://redirect.example.com/?target=https://defense.example.net/v3/__https:/example.org/news/__;tail'

    expect(purifyUrl(value, { unwrappers: [exampleUnwrapper, singleSlashUnwrapper] })).toBe(
      'https://example.org/news/',
    )
  })

  it('should keep the wrapper when the target host is preceded by a username', () => {
    const value = 'https://redirect.example.com/?target=https://example.com@example.net/'

    expect(purifyUrl(value, { unwrappers: [exampleUnwrapper] })).toBe(value)
  })

  it('should keep the wrapper when the target carries a username and password', () => {
    const value = 'https://redirect.example.com/?target=https://user:secret@example.net/'

    expect(purifyUrl(value, { unwrappers: [exampleUnwrapper] })).toBe(value)
  })

  it('should keep the wrapper when an entity-encoded at sign decodes into a username', () => {
    const value =
      'https://redirect.example.com/?target=https%3A%2F%2Fexample.com%26%2364%3Bexample.net%2F%26page%3D1'

    expect(purifyUrl(value, { unwrappers: [exampleUnwrapper] })).toBe(value)
  })

  it('should keep the wrapper when an archived target is preceded by a username', () => {
    const value = 'https://web.archive.org/web/20200101000000/example.com@example.net'

    expect(purifyUrl(value, { unwrappers: [unwrapWebArchive] })).toBe(value)
  })

  it('should unwrap a target with an at sign in its path and query', () => {
    const value =
      'https://redirect.example.com/?target=https%3A%2F%2Fexample.net%2F%40author%3Fmail%3Dreader%40example.com'
    const expected = 'https://example.net/@author?mail=reader@example.com'

    expect(purifyUrl(value, { unwrappers: [exampleUnwrapper] })).toBe(expected)
  })
})

describe('unwrapUrl with options', () => {
  const repairUrlFn: RepairUrlFn = (url, baseUrl) => {
    return repairUrl(url.replace(defangedSchemeRegex, 'https:'), baseUrl)
  }

  it('should repair the target with a custom repairUrlFn', () => {
    const value = 'https://www.google.com/url?q=hxxps://example.com/post'
    const expected = 'https://example.com/post'

    expect(unwrapUrl(value, { unwrappers: [unwrapGoogle], repairUrlFn })).toBe(expected)
  })

  it('should use the default unwrappers when the options name none', () => {
    const value = 'https://www.google.com/url?q=hxxps://example.com/post'
    const expected = 'https://example.com/post'

    expect(unwrapUrl(value, { repairUrlFn })).toBe(expected)
  })

  it('should use the unwrapper list from the options', () => {
    const value = 'https://redirect.example.com/?target=https%3A%2F%2Fexample.com%2Fpost'
    const expected = 'https://example.com/post'

    expect(unwrapUrl(value, { unwrappers: [exampleUnwrapper] })).toBe(expected)
  })

  it('should leave a defanged target alone with the default repair', () => {
    const value = 'https://www.google.com/url?q=hxxps://example.com/post'

    expect(unwrapUrl(value, {})).toBeUndefined()
  })

  it('should open only the outer wrapper by default', () => {
    const value = 'https://i0.wp.com/i1.wp.com/example.com/photo.jpg'
    const expected = 'https://i1.wp.com/example.com/photo.jpg'

    expect(unwrapUrl(value, { unwrappers: imageProxyUnwrappers })).toBe(expected)
  })

  it('should return the innermost target within maxUnwrapDepth', () => {
    const value = 'https://i0.wp.com/i1.wp.com/example.com/photo.jpg'
    const options = {
      unwrappers: imageProxyUnwrappers,
      maxUnwrapDepth: 12,
    }
    const expected = 'https://example.com/photo.jpg'

    expect(unwrapUrl(value, options)).toBe(expected)
  })

  it('should stop at maxUnwrapDepth', () => {
    const value = 'https://i0.wp.com/i1.wp.com/i2.wp.com/example.com/photo.jpg'
    const options = {
      unwrappers: imageProxyUnwrappers,
      maxUnwrapDepth: 2,
    }
    const expected = 'https://i2.wp.com/example.com/photo.jpg'

    expect(unwrapUrl(value, options)).toBe(expected)
  })

  it('should return undefined when maxUnwrapDepth is zero', () => {
    const value = 'https://i0.wp.com/example.com/photo.jpg'
    const options = {
      unwrappers: imageProxyUnwrappers,
      maxUnwrapDepth: 0,
    }

    expect(unwrapUrl(value, options)).toBeUndefined()
  })

  it('should return undefined for a url with no wrapper at any maxUnwrapDepth', () => {
    const value = 'https://example.com/photo.jpg'
    const options = {
      unwrappers: imageProxyUnwrappers,
      maxUnwrapDepth: 12,
    }

    expect(unwrapUrl(value, options)).toBeUndefined()
  })
})

const pathTargetUnwrappers = [
  ...advertisingUnwrappers,
  ...affiliateUnwrappers,
  ...archiveProxyUnwrappers,
  ...downloadMeasurementUnwrappers,
  ...emailTrackingUnwrappers,
  ...feedToolUnwrappers,
  ...imageProxyUnwrappers,
  ...subscribeIntentUnwrappers,
  ...defaultUnwrappers,
]

// Each wrapper names the scheme of a target written without one.
const defangedPathUrls = [
  'https://flex2.acast.com/s/show/u/hxxps://example.com/post',
  'https://circulate.it/r/token/hxxps://example.com/post',
  'https://adf.ly/123/hxxps://example.com/post',
  'https://translated.turbopages.org/proxy_u/en-ru/https/hxxps://example.com/post',
  'https://cdn.ampproject.org/i/s/hxxps://example.com/post',
  'https://cdn.ampproject.org/c/s/hxxps://example.com/post',
  'https://growx.podkite.com/https/show/hxxps://example.com/post',
  'https://dts.podtrac.com/redirect.mp3/hxxps://example.com/post',
  'https://play.podtrac.com/show/hxxps://example.com/post',
  'https://www.podtrac.com/pts/redirect.mp3/hxxps://example.com/post',
  'https://fdlyr.co/d/show/hxxps://example.com/post',
  'https://d.5by5.net/redirect.mp3/hxxps://example.com/post',
  'https://morss.it/hxxps://example.com/post',
  'https://audio.voxnest.com/stream/show/hxxps://example.com/post',
  'https://warp.ndl.go.jp/web/20200101000000/hxxps://example.com/post',
  'https://webarchive.nla.gov.au/awa/20200101000000/hxxps://example.com/post',
  'https://vefsafn.is/is/20200101000000/hxxps://example.com/post',
  'https://public3.pagefreezer.com/browse/collection/01-01-2020T00:00/hxxps://example.com/post',
  'https://web.archive.org/web/20200101000000/hxxps://example.com/post',
  'https://archive.ph/20200101000000/hxxps://example.com/post',
  'https://stats.mohtwize.net/redirect.mp3?fileURL=/hxxps://example.com/post',
  'https://sur.ly/o/hxxps://example.com/post',
  'https://t.yesware.com/tt/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa/bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb/cccccccccccccccccccccccccccccccc/hxxps://example.com/post',
  'https://www.google.com/amp/s/hxxps://example.com/post',
  'https://example.org/cdn-cgi/image/width=80/hxxps://example.com/post',
]

const slashedTargetUrls: Array<[string, string]> = [
  [
    'https://stats.mohtwize.net/redirect.mp3?fileURL=//example.com/x.mp3',
    'https://example.com/x.mp3',
  ],
  ['https://sur.ly/o/%2Fexample.com/x.mp3', 'https://example.com/x.mp3'],
  ['https://www.google.com/amp/s/%2Fexample.com/x.mp3', 'https://example.com/x.mp3'],
  ['https://archive.ph/20200101000000//example.com/a//b', 'http://example.com/a//b'],
]

describe('purifyUrl with a slash before the target', () => {
  it.each(slashedTargetUrls)('should unwrap %s', (value, expected) => {
    expect(purifyUrl(value, { unwrappers: pathTargetUnwrappers })).toBe(expected)
  })
})

// Each writes 127.0.0.1 another way behind a complete scheme.
const numericHostUrls = [
  'https://www.google.com/url?q=http://2130706433/post',
  'https://www.google.com/url?q=http://127.1/post',
  'https://www.google.com/url?q=http://127.000.000.001/post',
  'https://www.google.com/url?q=HTTP://127.1/post',
  'https://www.google.com/url?q=%20http://127.1/post',
  'https://www.example.com/go?url=http://2130706433/post',
]

describe('purifyUrl with a number for a host', () => {
  it.each(numericHostUrls)('should open the complete url in %s', (value) => {
    const expected = 'http://127.0.0.1/post'

    expect(purifyUrl(value, { unwrappers: [unwrapGoogle, unwrapGenericCarrier] })).toBe(expected)
  })

  it('should open the complete url a wrapper forwards over https', () => {
    const value = 'https://sur.ly/o/http%3A%2F%2F127.1%2Fpost'
    const expected = 'https://127.0.0.1/post'

    expect(purifyUrl(value, { unwrappers: pathTargetUnwrappers })).toBe(expected)
  })

  it('should keep the wrapper of a number behind a damaged scheme', () => {
    const value = 'https://www.google.com/url?q=https:/2020/12/post'

    expect(purifyUrl(value)).toBe(value)
  })
})

describe('purifyUrl with a custom repairUrlFn', () => {
  // Security mail defangs a link as `hxxps://`, which trousse's `repairUrl` leaves alone.
  const repairUrlFn: RepairUrlFn = (url, baseUrl) => {
    return repairUrl(url.replace(defangedSchemeRegex, 'https:'), baseUrl)
  }

  it.each(defangedPathUrls)('should repair the target of %s before its scheme is read', (value) => {
    const expected = 'https://example.com/post'

    expect(purifyUrl(value, { unwrappers: pathTargetUnwrappers, repairUrlFn })).toBe(expected)
  })

  it('should repair the target of a factory-built unwrapper', () => {
    const value = 'https://www.google.com/url?q=hxxps://example.com/post'
    const expected = 'https://example.com/post'

    expect(purifyUrl(value, { unwrappers: [unwrapGoogle], repairUrlFn })).toBe(expected)
  })

  it('should repair the target a hand-written unwrapper reads through its helpers', () => {
    const value = 'https://www.addtoany.com/share#url=hxxps://example.com/post'
    const expected = 'https://example.com/post'

    expect(purifyUrl(value, { unwrappers: [unwrapAddToAny], repairUrlFn })).toBe(expected)
  })

  it('should pass the options on to an unwrapper a hand-written one calls', () => {
    const outerUnwrapper = createUnwrapper({
      hosts: 'outer.example.com',
      unwrap: (url, options) => {
        return unwrapGoogle(new URL(`https://www.google.com/url${url.search}`), options)
      },
    })
    const value = 'https://outer.example.com/?q=hxxps://example.com/post'
    const expected = 'https://example.com/post'

    expect(purifyUrl(value, { unwrappers: [outerUnwrapper], repairUrlFn })).toBe(expected)
  })

  it('should repair the target of an unwrapper that takes only the url', () => {
    const singleArgumentUnwrapper = (url: URL): string | undefined => {
      if (url.hostname !== 'outer.example.com') {
        return
      }

      return url.pathname.slice('/out/'.length)
    }
    const value = 'https://outer.example.com/out/hxxps://example.com/post'
    const expected = 'https://example.com/post'

    expect(purifyUrl(value, { unwrappers: [singleArgumentUnwrapper], repairUrlFn })).toBe(expected)
  })

  it('should let a custom repairUrlFn pick the scheme of a protocol-relative target', () => {
    const httpRepairUrlFn: RepairUrlFn = (url, baseUrl) => {
      return repairUrl(url.replace(protocolRelativeRegex, 'http://'), baseUrl)
    }
    const value = 'https://redirect.example.com/?target=%2F%2Fexample.com%2Fembed.html'
    const expected = 'http://example.com/embed.html'

    expect(purifyUrl(value, { unwrappers: [exampleUnwrapper], repairUrlFn: httpRepairUrlFn })).toBe(
      expected,
    )
  })

  it('should keep the wrapper of a target only the custom repair reads, by default', () => {
    const value = 'https://www.google.com/url?q=hxxps://example.com/post'
    const expected = 'https://www.google.com/url?q=hxxps://example.com/post'

    expect(purifyUrl(value, { unwrappers: [unwrapGoogle] })).toBe(expected)
  })

  it('should repair a target with trousse repairUrl by default', () => {
    const value = 'https://www.google.com/url?q=https:/example.com/post'
    const expected = 'https://example.com/post'

    expect(purifyUrl(value, { unwrappers: [unwrapGoogle] })).toBe(expected)
  })

  it('should run an unwrapper that takes only the url with the default repair', () => {
    const singleArgumentUnwrapper: UrlUnwrapper = (url) => {
      return url.searchParams.get('target') ?? undefined
    }
    const value = 'https://outer.example.com/?target=%20example.com/post'
    const expected = 'https://example.com/post'

    expect(purifyUrl(value, { unwrappers: [singleArgumentUnwrapper] })).toBe(expected)
  })

  it('should throw when repairUrlFn answers with a promise', () => {
    // biome-ignore lint/plugin/noDoubleCast: A caller can pass a hook answering a promise.
    const promisingRepairUrlFn = (() => {
      return Promise.resolve('https://example.org/other')
    }) as unknown as RepairUrlFn
    const value = 'https://www.google.com/url?q=https://example.com/post'
    const throwing = () => {
      return purifyUrl(value, { unwrappers: [unwrapGoogle], repairUrlFn: promisingRepairUrlFn })
    }

    expect(throwing).toThrow('repairUrlFn returned a promise')
  })

  it('should keep the wrapper of a target an empty repairUrlFn answer drops', () => {
    const value = 'https://www.google.com/url?q=https://example.com/post'
    const expected = 'https://www.google.com/url?q=https://example.com/post'

    expect(purifyUrl(value, { unwrappers: [unwrapGoogle], repairUrlFn: () => '' })).toBe(expected)
  })

  it('should trim a trailing line feed the custom repairUrlFn leaves', () => {
    const identityRepairUrlFn: RepairUrlFn = (url) => {
      return url
    }
    const value = 'https://redirect.example.com/?target=https%3A%2F%2Fexample.com%2Fpost%0A'
    const expected = 'https://example.com/post'
    const options = {
      unwrappers: [exampleUnwrapper],
      repairUrlFn: identityRepairUrlFn,
    }

    expect(purifyUrl(value, options)).toBe(expected)
  })

  it('should let a throwing repairUrlFn reach the caller', () => {
    const throwingRepairUrlFn: RepairUrlFn = () => {
      throw new Error('The url hook failed')
    }
    const value = 'https://www.google.com/url?q=https://example.com/post'
    const throwing = () => {
      return purifyUrl(value, { unwrappers: [unwrapGoogle], repairUrlFn: throwingRepairUrlFn })
    }

    expect(throwing).toThrow('The url hook failed')
  })

  it('should repair a target copied as-is from the query that is no url as written', () => {
    const value = 'https://href.li/?http://https://example.com/paper.pdf'
    const expected = 'https://example.com/paper.pdf'

    expect(purifyUrl(value, { unwrappers: [unwrapHrefLi] })).toBe(expected)
  })

  it('should repair a target copied as-is from the query that is a url as written', () => {
    const upgradingRepairUrlFn: RepairUrlFn = (url, baseUrl) => {
      return repairUrl(url, baseUrl).replace(httpSchemeRegex, 'https:')
    }
    const value = 'https://href.li/?http://example.com/post'
    const expected = 'https://example.com/post'

    const purified = purifyUrl(value, {
      unwrappers: [unwrapHrefLi],
      repairUrlFn: upgradingRepairUrlFn,
    })

    expect(purified).toBe(expected)
  })

  it('should resolve a target copied as-is from the query with a custom resolveUrlFn', () => {
    const value = 'https://href.li/?https://example.com/post'
    const expected = 'https://proxy.example.com/post'

    const purified = purifyUrl(value, {
      unwrappers: [unwrapHrefLi],
      resolveUrlFn: () => 'https://proxy.example.com/post',
    })

    expect(purified).toBe(expected)
  })

  it('should keep the fragment of the link on a target copied as-is from the query', () => {
    const value = 'https://href.li/?https://example.com/post#top'
    const expected = 'https://example.com/post#top'

    expect(purifyUrl(value, { unwrappers: [unwrapHrefLi] })).toBe(expected)
  })

  it('should keep the wrapper of a raw query target an empty repairUrlFn answer drops', () => {
    const value = 'https://href.li/?https://example.com/post'

    expect(purifyUrl(value, { unwrappers: [unwrapHrefLi], repairUrlFn: () => '' })).toBe(value)
  })

  it('should keep the wrapper of a bare host only its https form is repaired to', () => {
    const schemeRepairUrlFn: RepairUrlFn = (url) => {
      return url.startsWith('https://') ? url : ''
    }
    const value = 'https://www.google.com/url?q=www.example.com/post'

    expect(purifyUrl(value, { unwrappers: [unwrapGoogle], repairUrlFn: schemeRepairUrlFn })).toBe(
      value,
    )
  })
})

describe('self-referential ref param', () => {
  it('should strip ref when its value is the same host', () => {
    const value = 'https://example.com/post?ref=example.com'
    const expected = 'https://example.com/post'

    expect(stripTrackingParams(value)).toBe(expected)
  })

  it('should keep ref when its value is a different host', () => {
    const value = 'https://example.com/post?ref=other.com'

    expect(stripTrackingParams(value)).toBe(value)
  })

  it('should ignore www when comparing the host and the ref value', () => {
    const value = 'https://example.com/post?ref=www.example.com'
    const expected = 'https://example.com/post'

    expect(stripTrackingParams(value)).toBe(expected)
  })

  it('should ignore case when comparing the host and the ref value', () => {
    const value = 'https://example.com/post?ref=WWW.Example.com'
    const expected = 'https://example.com/post'

    expect(stripTrackingParams(value)).toBe(expected)
  })

  it('should strip a capitalized Ref when its value is the same host', () => {
    const value = 'https://example.com/post?Ref=example.com'
    const expected = 'https://example.com/post'

    expect(stripTrackingParams(value)).toBe(expected)
  })

  it('should strip an uppercase REF when its value is the same host', () => {
    const value = 'https://example.com/post?REF=example.com'
    const expected = 'https://example.com/post'

    expect(stripTrackingParams(value)).toBe(expected)
  })

  it('should keep a capitalized Ref when its value is a different host', () => {
    const value = 'https://example.com/post?Ref=example.org'

    expect(stripTrackingParams(value)).toBe(value)
  })

  it('should strip a Unicode ref naming the same internationalized host', () => {
    const value = 'https://bücher.example/post?ref=bücher.example'
    const expected = 'https://xn--bcher-kva.example/post'

    expect(stripTrackingParams(value)).toBe(expected)
  })

  it('should strip an uppercase Unicode ref naming the same internationalized host', () => {
    const value = 'https://bücher.example/post?ref=BÜCHER.example'
    const expected = 'https://xn--bcher-kva.example/post'

    expect(stripTrackingParams(value)).toBe(expected)
  })

  it('should keep a Unicode ref naming another internationalized host', () => {
    const value = 'https://bücher.example/post?ref=bücherei.example'
    const expected = 'https://xn--bcher-kva.example/post?ref=b%C3%BCcherei.example'

    expect(stripTrackingParams(value)).toBe(expected)
  })

  it('should keep a ref holding the same host followed by a path', () => {
    const value = 'https://example.com/post?ref=example.com/about'

    expect(stripTrackingParams(value)).toBe(value)
  })

  it('should keep an empty ref', () => {
    const value = 'https://example.com/post?ref='

    expect(stripTrackingParams(value)).toBe(value)
  })

  it('should keep a ref holding the same host followed by whitespace', () => {
    const value = 'https://example.com/post?ref=example.com%20'

    expect(stripTrackingParams(value)).toBe(value)
  })

  it('should keep a ref holding the same host followed by a query', () => {
    const value = 'https://example.com/post?ref=example.com%3Fx'

    expect(stripTrackingParams(value)).toBe(value)
  })

  it('should keep a ref holding the same host followed by a fragment', () => {
    const value = 'https://example.com/post?ref=example.com%23x'

    expect(stripTrackingParams(value)).toBe(value)
  })

  it('should keep a ref holding the same host followed by a backslash', () => {
    const value = 'https://example.com/post?ref=example.com%5Cx'

    expect(stripTrackingParams(value)).toBe(value)
  })

  it('should keep a ref holding the same host with a port', () => {
    const value = 'https://example.com/post?ref=example.com:8080'

    expect(stripTrackingParams(value)).toBe(value)
  })

  it('should keep a ref holding credentials before the same host', () => {
    const value = 'https://example.com/post?ref=user@example.com'

    expect(stripTrackingParams(value)).toBe(value)
  })

  it('should keep a ref to another host next to a self-referential one', () => {
    const value = 'https://example.com/post?ref=example.com&ref=partner.com'
    const expected = 'https://example.com/post?ref=partner.com'

    expect(stripTrackingParams(value)).toBe(expected)
  })

  it('should keep a self-referential ref with a custom list lacking housekeeping', () => {
    const value = 'https://example.com/post?ref=example.com&keep=1'
    const options = { trackingParams: ['utm_source'] }

    expect(purifyUrl(value, options)).toBe(value)
  })

  it('should strip a self-referential ref with a custom list spreading housekeeping', () => {
    const value = 'https://example.com/post?ref=example.com&keep=1'
    const options = { trackingParams: [...housekeepingParams, 'utm_source'] }
    const expected = 'https://example.com/post?keep=1'

    expect(purifyUrl(value, options)).toBe(expected)
  })

  it('should strip a self-referential ref after unwrapping', () => {
    const target = 'https://example.com/post?ref=example.com'
    const value = `https://redirect.example.com/?target=${encodeURIComponent(target)}`
    const options = { unwrappers: [exampleUnwrapper] }
    const expected = 'https://example.com/post'

    expect(purifyUrl(value, options)).toBe(expected)
  })
})

const visitorIdPairs = [
  'at_recipient_id=726375-1445943273-3b9dcb0c',
  'avpt=MWFiY2RlZjJnaGlqaw==',
  '_bta_tid=3.GcU.CCc_fg.GE4b.AifzCw..AowKqQ.b..l.Ai8k.a.VThB3A.VThWaA.eTer8Q',
  '_cldee=yvVVtw4brY4e4DJnJ8Gm9wrMt06-3_pekXklmtKBi3D4N-JUrXCEzyZ7rIlKPgEH',
  'adobe_mc=MCMID%3D85381836487430279414202976658903519127%7CTS%3D1593575585',
  'adobe_mc_ref=https%3A%2F%2Fwww.google.com%2F',
  'adobe_mc_sdid=SDID%3D5882761C56B77771-20C5EAB9F4A6ED5D%7CTS%3D1708102917',
  'bbeml=tp-JnbQKmfglEe_obdIa3X7mQ.jh9Xpt_ebFkqw0JQs5iM9uw',
  'cnvx=MWFiY2RlZjJnaGlqaw==',
  'cplk=MWFiY2RlZjJnaGlqaw==',
  'dlrf=MWFiY2RlZjJnaGlqaw==',
  'dm_i=7NIQ,X8NW,2Q6L4J,2LCI1,1',
  'dmpr=MWFiY2RlZjJnaGlqaw==',
  'elq=69687cef7ba5480eb01403b67061a523',
  'ET_RID=50021218',
  'evlk=MWFiY2RlZjJnaGlqaw==',
  'exln=MWFiY2RlZjJnaGlqaw==',
  'fqnt=MWFiY2RlZjJnaGlqaw==',
  'gwpx=MWFiY2RlZjJnaGlqaw==',
  'hvrq=MWFiY2RlZjJnaGlqaw==',
  'igsi=MWFiY2RlZjJnaGlqaw==',
  'jplx=MWFiY2RlZjJnaGlqaw==',
  'knvt=MWFiY2RlZjJnaGlqaw==',
  'lqvp=MWFiY2RlZjJnaGlqaw==',
  'mdxt=MWFiY2RlZjJnaGlqaw==',
  'ml_sub=2685160030524675798',
  'ml_sub_hash=c3v1',
  'obrf=MWFiY2RlZjJnaGlqaw==',
  'os_ehash=44@experian:ce90181b0c3c1c3ceab4056c1ed1ff02',
  'psln=MWFiY2RlZjJnaGlqaw==',
  'rpxt=MWFiY2RlZjJnaGlqaw==',
  'sc_customer=4c273631e5af1de2c2532e76e5ab0234',
  'sc_eh=dce96511bd4d0f151',
  'sc_uid=NddwLWGhWM',
  'spUserID=MTU0NjQwMzQ1NjQxS0',
  'srtk=MWFiY2RlZjJnaGlqaw==',
  'trk_contact=8T0747KP65NMVFNSLND94PJNEK',
  'vrfl=MWFiY2RlZjJnaGlqaw==',
  'xtok=MWFiY2RlZjJnaGlqaw==',
]

const eloquaHosts = [
  'app.explore.example.com',
  'application.example.com',
  'apps.global.example.com',
  'clk.example.com',
  'images.econnect.example.com',
  'link.e.example.com',
  'eloqua.com',
  'now.eloqua.com',
  's2027422842.t.en25.com',
]

describe('visitor id params', () => {
  it.each(visitorIdPairs)('should strip %s', (pair) => {
    const value = `https://example.com/article?id=42&${pair}`
    const expected = 'https://example.com/article?id=42'

    expect(purifyUrl(value)).toBe(expected)
  })

  it.each(eloquaHosts)('should keep elq on the Eloqua host %s', (host) => {
    const value = `https://${host}/e/es?s=1427524768&e=2572060&elq=69687cef7ba5480eb01403b67061a523`

    expect(purifyUrl(value)).toBe(value)
  })

  it('should strip elq on a host that only starts like an Eloqua host', () => {
    const value = 'https://apply.example.com/?id=42&elq=69687cef7ba5480eb01403b67061a523'
    const expected = 'https://apply.example.com/?id=42'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should strip elq on a host that only ends in the same letters', () => {
    const value = 'https://noten25.com/?id=42&elq=69687cef7ba5480eb01403b67061a523'
    const expected = 'https://noten25.com/?id=42'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should strip elq on a host that only starts with an Eloqua domain', () => {
    const value = 'https://en25.com.example.com/?id=42&elq=69687cef7ba5480eb01403b67061a523'
    const expected = 'https://en25.com.example.com/?id=42'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should strip cvid on MSN', () => {
    const value =
      'https://www.msn.com/de-de/finanzen/top-stories/neue-regeln-im-supermarkt/ar-AA1qPITh?cvid=3ec114f2f14f4d48ac4aed1ee77d4074&ei=27'
    const expected =
      'https://www.msn.com/de-de/finanzen/top-stories/neue-regeln-im-supermarkt/ar-AA1qPITh?ei=27'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should keep cvid on another host', () => {
    const value = 'https://example.com/video?cvid=3ec114f2f14f4d48ac4aed1ee77d4074'

    expect(purifyUrl(value)).toBe(value)
  })

  it('should strip a hashed user_email_address on TED', () => {
    const value =
      'https://www.ted.com/talks/richard_reeves_how_to_solve_the_education_crisis_for_boys_and_men/c?user_email_address=261da4b3403e372197fe941147a78e48'
    const expected =
      'https://www.ted.com/talks/richard_reeves_how_to_solve_the_education_crisis_for_boys_and_men/c'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should keep a plain user_email_address on TED', () => {
    const value = 'https://www.ted.com/newsletter?user_email_address=reader@example.com'

    expect(purifyUrl(value)).toBe(value)
  })

  it('should keep user_email_address on another host', () => {
    const value = 'https://example.com/account?user_email_address=261da4b3403e372197fe941147a78e48'

    expect(purifyUrl(value)).toBe(value)
  })
})

describe('signed query', () => {
  it('should keep the query of a signed file url whole', () => {
    const value =
      'https://cdn.example.com/api/utils/file/11602721.mp4?id=4A665C2C-D81B-4313-999C-3D24CB22911E&ts=1822903430&sig=NtAM31UkcdrglORmOSBE8bin4bg%3d'

    expect(purifyUrl(value)).toBe(value)
  })

  it('should keep the query whole when it carries sig', () => {
    const value = 'https://cdn.example.com/file.mp4?ts=1822903430&sig=NtAM31UkcdrglORmOSBE8bin4bg'

    expect(stripTrackingParams(value)).toBe(value)
  })

  it('should keep the query whole when it carries signature', () => {
    const value =
      'https://example.com/api/link?url=https%3A%2F%2Fexample.org%2F&timestamp=1652349406353&signature=867d5a792ea21a4f'

    expect(stripTrackingParams(value)).toBe(value)
  })

  it('should keep the query whole when it carries X-Amz-Signature', () => {
    const value =
      'https://bucket.example.com/report.pdf?X-Amz-Expires=86400&utm_source=feed&X-Amz-Signature=3f1c2b9a'

    expect(stripTrackingParams(value)).toBe(value)
  })

  it('should keep the query whole when it carries X-Goog-Signature', () => {
    const value =
      'https://storage.example.com/report.pdf?X-Goog-Expires=900&_=1736305435&X-Goog-Signature=9a8b7c6d'

    expect(stripTrackingParams(value)).toBe(value)
  })

  it('should keep the query of a target Proofpoint v3 signs', () => {
    const value =
      'https://urldefense.com/v3/__https://www.example.org/donate?id=7&srsltid=AfmBOoq2__;!!HYjtAOY1tjP_!JfAKKh62FK0z3GA5t8dSjneRy9ML6qg3Y4aQOrUt$'

    expect(stripTrackingParams(value)).toBe(value)
  })

  it('should keep the query of a target Proofpoint v3 signs with its delimiters escaped', () => {
    const value =
      'https://urldefense.com/v3/__https://www.example.org/donate?fbclid=IwAR2F__%3B%21%21HYjtAOY1tjP_%21JfAKKh62FK0z3GA5t8dSjneRy9ML6qg3Y4aQOrUt%24'

    expect(stripTrackingParams(value)).toBe(value)
  })

  it('should keep the query of a target Check Point v2 signs', () => {
    const value =
      'https://protect.checkpoint.com/v2/r01/___https:/www.example.org/?srsltid=AfmBOoq2___.YzJ1OndlY29tbXVuaWNhdGlvbnM6YzpvOmFhZTE1NjBhNDllNGFkZjI'

    expect(stripTrackingParams(value)).toBe(value)
  })

  it('should keep the query of a target Check Point v2 signs beside params added to the link', () => {
    const value =
      'https://url.avanan.click/v2/___https:/www.example.org/?igsh=MzRlODBi___.YzJ1OndlY29tbXVuaWNhdGlvbnM6YzpvOmFhZTE1NjBhNDllNGFkZjI&source=gmail&ust=1696557563244000'

    expect(stripTrackingParams(value)).toBe(value)
  })

  it('should strip tracking from a path that only starts as a signed target does', () => {
    const value = 'https://example.com/v3/__init__?fbclid=abc'
    const expected = 'https://example.com/v3/__init__'

    expect(stripTrackingParams(value)).toBe(expected)
  })

  it('should read a long path of signed target delimiters', () => {
    const value = `https://example.com/v3/__${'__;'.repeat(100_000)}?id=1`

    expect(stripTrackingParams(value)).toBe(value)
  })

  it('should read a long path of underscores', () => {
    const value = `https://example.com/v2/${'_'.repeat(300_000)}?id=1`

    expect(stripTrackingParams(value)).toBe(value)
  })

  it('should strip tracking beside a param whose name is sig after a space', () => {
    const value = 'https://example.com/?fbclid=1&+sig=x'
    const expected = 'https://example.com/?+sig=x'

    expect(stripTrackingParams(value)).toBe(expected)
  })

  it('should strip ts from a url without a signature', () => {
    const value = 'https://cdn.example.com/file.mp4?id=4A665C2C&ts=1822903430'
    const expected = 'https://cdn.example.com/file.mp4?id=4A665C2C'

    expect(stripTrackingParams(value)).toBe(expected)
  })

  it('should strip a query whose param name only ends in sig', () => {
    const value =
      'https://example.com/news/article.html?guccounter=1&guce_referrer=aHR0cHM6Ly93d3cuYmluZy5jb20v&guce_referrer_sig=AQAAAJjHlYZ2iDWX'
    const expected = 'https://example.com/news/article.html'

    expect(stripTrackingParams(value)).toBe(expected)
  })

  it('should strip a query whose nested url carries sig', () => {
    const value =
      'https://example.com/share?url=https%3A%2F%2Fcdn.example.org%2Ffile.mp4%3Fsig%3Dabc&fbclid=abc'
    const expected =
      'https://example.com/share?url=https%3A%2F%2Fcdn.example.org%2Ffile.mp4%3Fsig%3Dabc'

    expect(stripTrackingParams(value)).toBe(expected)
  })

  it('should keep a self-referential ref on a signed url', () => {
    const value = 'https://example.com/post?ref=example.com&sig=NtAM31UkcdrglORmOSBE8bin4bg'

    expect(stripTrackingParams(value)).toBe(value)
  })

  it('should keep the query of a signed target whole after unwrapping', () => {
    const target =
      'https://cdn.example.com/file.mp4?id=4A665C2C&ts=1822903430&sig=NtAM31UkcdrglORmOSBE8bin4bg'
    const value = `https://redirect.example.com/?target=${encodeURIComponent(target)}`
    const options = { unwrappers: [exampleUnwrapper] }

    expect(purifyUrl(value, options)).toBe(target)
  })
})

const clickIdPairs = [
  'epik=dj0yJnU9OFFsdVg5aWhNTzMtbV9maDE1TVdzV19CNDEwYXpTT3AmcD0w',
  'k_clickid=687d7a21-2b80-46c5-ac31-cb4b34966bbe',
  'li_fat_id=dfca5668-0b3e-4a74-abcd-83e813db6628',
  'mt_click_id=mt-au81g1-1630667346-2225611561',
  'rdt_cid=4451609530094436111',
  'stkn=3f9a1c7be204',
  'syclid=cira8a6f216gn4qi16u0',
  'sznclid=CP1LgYAP1LgYAD3ACCENAiEsAP',
  'tgclid=06010027-0044-4b58-ba00-0d136453b7f8',
  'ymclid=51656077640756286051001',
]

describe('click id params', () => {
  it.each(clickIdPairs)('should strip %s', (pair) => {
    const value = `https://example.com/product?id=42&${pair}`
    const expected = 'https://example.com/product?id=42'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should keep k_clickid when it holds the click id of an affiliate network', () => {
    const value =
      'https://www.vrbo.com/3602281?k_clickid=f81ced04ce0011f082b309030a82b839&CJEVENT=f81ced04ce0011f082b309030a82b839'

    expect(purifyUrl(value)).toBe(value)
  })

  it('should strip the reload flag of the Cookie Notice plugin', () => {
    const value = 'https://example.com/?p=42&cn-reloaded=1'
    const expected = 'https://example.com/?p=42'

    expect(purifyUrl(value)).toBe(expected)
  })
})

const campaignPairs = [
  'pk_kwd=jandirkvanderburg',
  'pk_cpn=-ex-talkp-pc',
  'itm_term=Subs',
  'int_cmp=INS-intDLR',
  'at_link_origin=bbcbrasil',
  'at_custom1=%5Bpost+type%5D',
  'at_custom_var5=marque',
  'at_recipient_list=newsletter',
  'at_pos=0',
]

// Each param picks the page or the feed, and the page without it is another one or none.
const contentPairs = [
  'pk_no=1277435',
  'itm_seq_1=2',
  'int_artID=2080579',
  'at_code=295920',
  'at_uri=at%3A%2F%2Fdid%3Aplc%3Abtxrwcaeyodrap5m',
]

describe('campaign param names', () => {
  it.each(campaignPairs)('should strip %s', (pair) => {
    const value = `https://example.com/article?id=42&${pair}`
    const expected = 'https://example.com/article?id=42'

    expect(stripTrackingParams(value, campaignParams)).toBe(expected)
  })

  it.each(contentPairs)('should keep %s', (pair) => {
    const value = `https://example.com/article?id=42&${pair}`

    expect(stripTrackingParams(value, campaignParams)).toBe(value)
  })

  it('should strip ncid with a letter in its value', () => {
    const value = 'https://example.com/article?ncid=tweetlnkushpmg00000067'
    const expected = 'https://example.com/article'

    expect(stripTrackingParams(value, campaignParams)).toBe(expected)
  })

  it('should keep ncid with digits only', () => {
    const value = 'https://example.com/components/rssfeed.php?ncid=3'

    expect(stripTrackingParams(value, campaignParams)).toBe(value)
  })

  it('should strip pk_vid with a letter in its value', () => {
    const value = 'https://example.com/article?pk_vid=7eb2df1fb11b8b291754474989f8e654'
    const expected = 'https://example.com/article'

    expect(stripTrackingParams(value, campaignParams)).toBe(expected)
  })

  it('should keep pk_vid with digits only', () => {
    const value = 'https://example.com/media/view_video.php?pk_vid=0000014434'

    expect(stripTrackingParams(value, campaignParams)).toBe(value)
  })
})

describe('url signed with st', () => {
  it('should keep ts', () => {
    const value =
      'https://cdn.example.com/photo.jpg?v=0&st=wuU8ksZw6PBnVQzRVZdl_E_JGT9w-DKKpvmY9u7CP0c&ts=1600812000&e=0'

    expect(purifyUrl(value)).toBe(value)
  })

  it('should keep the query whole', () => {
    const value =
      'https://cdn.example.com/photo.jpg?st=wuU8ksZw6PBnVQzRVZdl_E_JGT9w-DKKpvmY9u7CP0c&ts=1600812000&e=0&fbclid=abc'

    expect(purifyUrl(value)).toBe(value)
  })

  it('should strip ts beside a numeric st', () => {
    const value = 'https://example.com/list?st=1&ts=1600812000'
    const expected = 'https://example.com/list?st=1'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should strip ts beside a word st', () => {
    const value = 'https://example.com/list?st=news&ts=1600812000'
    const expected = 'https://example.com/list?st=news'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should strip ts beside an st longer than a signature', () => {
    const value =
      'https://example.com/list?st=wuU8ksZw6PBnVQzRVZdl_E_JGT9w-DKKpvmY9u7CP0cA&ts=1600812000'
    const expected = 'https://example.com/list?st=wuU8ksZw6PBnVQzRVZdl_E_JGT9w-DKKpvmY9u7CP0cA'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should strip ts beside a signature-shaped value of another param', () => {
    const value =
      'https://example.com/list?id=wuU8ksZw6PBnVQzRVZdl_E_JGT9w-DKKpvmY9u7CP0c&ts=1600812000'
    const expected = 'https://example.com/list?id=wuU8ksZw6PBnVQzRVZdl_E_JGT9w-DKKpvmY9u7CP0c'

    expect(purifyUrl(value)).toBe(expected)
  })
})

const socialSiteLinks: Array<[string, string]> = [
  ['https://youtu.be/PtFbsZ3pfXY?si=LMIxUtIEVuITFITb&t=90', 'https://youtu.be/PtFbsZ3pfXY?t=90'],
  [
    'https://music.youtube.com/watch?v=cOOun1pbkJo&si=j9J5gDSNC2SowgTQ',
    'https://music.youtube.com/watch?v=cOOun1pbkJo',
  ],
  [
    'https://www.youtube-nocookie.com/embed/cOOun1pbkJo?si=LMIxUtIEVuITFITb&start=90',
    'https://www.youtube-nocookie.com/embed/cOOun1pbkJo?start=90',
  ],
  [
    'https://www.youtube.com/watch?v=K9ewUzyg7mk&feature=fvwrel',
    'https://www.youtube.com/watch?v=K9ewUzyg7mk',
  ],
  [
    'https://www.youtube.com/watch?v=cOOun1pbkJo&pp=ygUOemFtYnJhIGVzdGViYW4%3D',
    'https://www.youtube.com/watch?v=cOOun1pbkJo',
  ],
  [
    'https://www.youtube.com/watch?v=a8RHqN93qfo&source_ve_path=MjE0Mjgz&embeds_referring_euri=https%3A%2F%2Fexample.com%2F',
    'https://www.youtube.com/watch?v=a8RHqN93qfo',
  ],
  [
    'https://www.youtube.com/watch?time_continue=2&v=04bFaAZuuQM&embeds_referring_origin=https://example.com',
    'https://www.youtube.com/watch?time_continue=2&v=04bFaAZuuQM',
  ],
  [
    'https://www.youtube.com/watch?v=DwgUQYTimKs&ab_channel=E3D',
    'https://www.youtube.com/watch?v=DwgUQYTimKs',
  ],
  ['https://x.com/looking_smart_?s=21&t=yQIfA7PvmX9KAmvILyLNaA', 'https://x.com/looking_smart_'],
  [
    'https://mobile.twitter.com/NoFunnyFacts?t=XwhYg4P2wOC3WTFsaVncaw&s=09',
    'https://mobile.twitter.com/NoFunnyFacts',
  ],
  [
    'https://x.com/latimes/status/1876312029868204538?s=46%26t=NGp4VPBAgm7IHopoLXIyBA',
    'https://x.com/latimes/status/1876312029868204538',
  ],
  [
    'https://twitter.com/StarTrek/status/1460714353682833411?t=mUMlhpYdF8O5sHJWY6DzMg%26s=19',
    'https://twitter.com/StarTrek/status/1460714353682833411',
  ],
  [
    'https://twitter.com/heyitsyogesh/status/1643842468176338944?cxt=HHwWgIDR5f2AjdAtAAAA',
    'https://twitter.com/heyitsyogesh/status/1643842468176338944',
  ],
  [
    'https://twitter.com/MarciRD?ref_src=twsrc%5Etfw&ref_url=http%3A%2F%2Fexample.com%2F',
    'https://twitter.com/MarciRD',
  ],
  [
    'https://twitter.com/i/moments/1047149988235661312?cn=ZmxleGlibGVfcmVjc18y',
    'https://twitter.com/i/moments/1047149988235661312',
  ],
  [
    'https://www.threads.com/@atul.gawande/post/DRSeu6xCXDi?xmt=AQF0mLk33jktg4AnOXqpLyZfIKXX&slof=1',
    'https://www.threads.com/@atul.gawande/post/DRSeu6xCXDi',
  ],
  [
    'https://www.threads.net/@filmriss_podcast?xmt=AQF0WGfvGrvXupCuVDq6rc2rW05uxOvpgIvwvuedclO4XQ',
    'https://www.threads.net/@filmriss_podcast',
  ],
  [
    'https://www.facebook.com/chautari24/posts/3018339024951588?__tn__=-R',
    'https://www.facebook.com/chautari24/posts/3018339024951588',
  ],
  [
    'https://web.facebook.com/groups/e.meta/files/?__cft__[0]=AZXcA5nI6lE1f-Me9qiHd',
    'https://web.facebook.com/groups/e.meta/files/',
  ],
  [
    'https://www.facebook.com/Kouraphelkythra/posts/1270000673157133?__xts__%5B0%5D=68.ARD1lSRizRDM8M',
    'https://www.facebook.com/Kouraphelkythra/posts/1270000673157133',
  ],
  [
    'https://www.facebook.com/groups/e.meta/files/?__cft__=AZXcA5nI6lE1f-Me9qiHd',
    'https://www.facebook.com/groups/e.meta/files/',
  ],
  [
    'https://www.facebook.com/groups/5468249543/permalink/10152121245439544/?comment_tracking=%7B%22tn%22%3A%22O%22%7D',
    'https://www.facebook.com/groups/5468249543/permalink/10152121245439544/',
  ],
  [
    'https://m.facebook.com/story.php?story_fbid=pfbid02wZPc9CrU4aqd6L7n4zVF7RwoHZXWwtFyaNPuHNjG9B6Q33CjgznxfmqN11trrPHal&id=100064786326428&sfnsn=scwspwa',
    'https://m.facebook.com/story.php?story_fbid=pfbid02wZPc9CrU4aqd6L7n4zVF7RwoHZXWwtFyaNPuHNjG9B6Q33CjgznxfmqN11trrPHal&id=100064786326428',
  ],
  [
    'https://www.facebook.com/groups/frosinone.italiani.it/permalink/2248253555983976/?rdid=9i4D2sMpXDAieQ5T',
    'https://www.facebook.com/groups/frosinone.italiani.it/permalink/2248253555983976/',
  ],
  [
    'https://www.facebook.com/watch/?v=583666568738065&extid=CL-UNK-UNK-UNK-AN_GK0T-GK1C',
    'https://www.facebook.com/watch/?v=583666568738065',
  ],
  [
    'https://www.facebook.com/story.php/?story_fbid=780068357266943&id=100057913576357&paipv=0',
    'https://www.facebook.com/story.php/?story_fbid=780068357266943&id=100057913576357',
  ],
  [
    'https://www.facebook.com/events/521867388254658/?action_history=%5B%7B%22surface%22%3A%22timeline%22%7D%5D',
    'https://www.facebook.com/events/521867388254658/',
  ],
  [
    'https://www.facebook.com/milkespresso/?hc_ref=SEARCH&hc_location=group',
    'https://www.facebook.com/milkespresso/',
  ],
  [
    'https://www.instagram.com/sarahjruthless/?ig_rid=7f8e5e78-1f5b-431e-93c6-2bcd49ade584',
    'https://www.instagram.com/sarahjruthless/',
  ],
  [
    'https://open.spotify.com/episode/2FenFDzrN4i4nnbEjX8kal?si=gBcQpLyqTo2GklLU_Q5tog&context=spotify%3Ashow%3A6zJHB6NsCIY9ZJo1gd9YvS',
    'https://open.spotify.com/episode/2FenFDzrN4i4nnbEjX8kal?context=spotify%3Ashow%3A6zJHB6NsCIY9ZJo1gd9YvS',
  ],
  [
    'https://open.spotify.com/episode/30DbWqUjxdo5bQbN9elPEB?go=1&sp_cid=091bbb746af460397ac453129e61ac77&nd=1&dlsi=56ac35edbc8c4504',
    'https://open.spotify.com/episode/30DbWqUjxdo5bQbN9elPEB?go=1&nd=1',
  ],
  [
    'https://www.linkedin.com/in/chadfoote?lipi=urn%3Ali%3Apage%3Ad_flagship3_profile_view_base_contact_details%3Bv1X%2Fk5c4RK61fZMfOviTYA%3D%3D',
    'https://www.linkedin.com/in/chadfoote',
  ],
  [
    'https://www.linkedin.com/jobs/view/4370813142/?eBP=NOT_ELIGIBLE_FOR_CHARGING&refId=Paz%2BD4Ina2h2qu%2BqfqL7rA%3D%3D&trackingId=IVIx4aYIdlcVv6XlV14hXA%3D%3D',
    'https://www.linkedin.com/jobs/view/4370813142/',
  ],
  [
    'https://uk.linkedin.com/in/marte-cazarez-d/?original_referer=https%3A%2F%2Fwww.google.com%2F',
    'https://uk.linkedin.com/in/marte-cazarez-d/',
  ],
  [
    'https://www.linkedin.com/authwall?trkInfo=AQHmltVsNZPxPgAAAX0G3p_olyGhNLXG05yd0VuQxOhsRZkou6Db9RJSlMgRPKqS&original_referer=https%3A%2F%2Fwww.google.com%2F&sessionRedirect=https%3A%2F%2Fwww.linkedin.com%2Fin%2Fchadfoote',
    'https://www.linkedin.com/authwall?sessionRedirect=https%3A%2F%2Fwww.linkedin.com%2Fin%2Fchadfoote',
  ],
  [
    'https://www.linkedin.com/feed/update/urn%3Ali%3Aactivity%3A6796072137842069504/?trkEmail=eml-email_notification_single_mentioned_you_in_this_01-notifications-1',
    'https://www.linkedin.com/feed/update/urn%3Ali%3Aactivity%3A6796072137842069504/',
  ],
  [
    'https://www.netflix.com/watch/80211499?trackId=13752289&tctx=0%2C0%2Cf6cf8096991db2bf45a87694153a9536bd40ac7d',
    'https://www.netflix.com/watch/80211499',
  ],
  [
    'https://www.netflix.com/title/80986797?s=i&trkid=13752289',
    'https://www.netflix.com/title/80986797?s=i',
  ],
  [
    'https://www.reddit.com/r/CrimsonDesert/comments/1rzh79w/pearl_abyss_insider_speaking_out/?share_id=KzAQbXN-e08eisdDGlHe3',
    'https://www.reddit.com/r/CrimsonDesert/comments/1rzh79w/pearl_abyss_insider_speaking_out/',
  ],
  [
    'https://www.reddit.com/r/PowerShell/comments/kdvthf/new_powershell_version_v720preview2_release_of/?correlation_id=18af22d7-57b1-44c3-9206-79ee30f3c02f',
    'https://www.reddit.com/r/PowerShell/comments/kdvthf/new_powershell_version_v720preview2_release_of/',
  ],
  [
    'https://old.reddit.com/r/sales/?after=t3_t9nx7h&rdt=46583',
    'https://old.reddit.com/r/sales/?after=t3_t9nx7h',
  ],
]

const socialSiteForeignLinks = [
  'https://example.com/watch?si=LMIxUtIEVuITFITb&feature=fvwrel&pp=ygUO&ab_channel=E3D&source_ve_path=MjE0Mjgz',
  'https://example.com/watch?s=21&t=yQIfA7PvmX9KAmvILyLNaA&ref_src=twsrc%5Etfw&cn=news',
  'https://example.com/watch?xmt=AQF0mLk33jktg4AnOXqpLyZfIKXX&slof=1',
  'https://example.com/watch?__tn__=-R&hc_ref=SEARCH&rdid=9i4D2sMpXDAieQ5T&extid=CL-UNK',
  'https://example.com/watch?action_history=opened&comment_tracking=on&paipv=0&sfnsn=mo',
  'https://example.com/watch?embeds_referring_euri=https%3A%2F%2Fexample.org%2F',
  'https://example.com/watch?lipi=urn%3Ali%3Apage%3Ad_flagship3_profile&original_referer=news',
  'https://example.com/watch?trkEmail=eml-email_notification',
  'https://example.com/watch?ig_rid=7f8e5e78-1f5b-431e-93c6-2bcd49ade584',
  'https://example.com/watch?sp_cid=091bbb746af460397ac453129e61ac77&dlsi=56ac35edbc8c4504',
  'https://example.com/watch?trackingId=pP54SWgfGwdK0hKKmIS4qQ%3D%3D&refId=pP54SWgfGwdK0hKKmIS4qQ%3D%3D',
  'https://example.com/watch?trackId=13752289&trkid=13752289',
  'https://example.com/watch?share_id=KzAQbXN-e08eisdDGlHe3&correlation_id=18af22d7&rdt=46583',
  'https://notyoutube.com/watch?v=cOOun1pbkJo&si=LMIxUtIEVuITFITb',
  'https://youtube.com.example.com/watch?v=cOOun1pbkJo&si=LMIxUtIEVuITFITb',
  'https://notfacebook.com/groups/e.meta/?rdid=9i4D2sMpXDAieQ5T',
  'https://facebook.com.example.com/groups/e.meta/?rdid=9i4D2sMpXDAieQ5T',
  'https://notlinkedin.com/in/chadfoote?refId=Paz%2BD4Ina2h2qu',
  'https://linkedin.com.example.com/in/chadfoote?refId=Paz%2BD4Ina2h2qu',
  'https://notnetflix.com/title/80986797?trkid=13752289',
  'https://netflix.com.example.com/title/80986797?trkid=13752289',
  'https://notspotify.com/episode/30DbWqUjxdo5bQbN9elPEB?si=gBcQpLyqTo2GklLU_Q5tog',
  'https://spotify.com.example.com/episode/30DbWqUjxdo5bQbN9elPEB?si=gBcQpLyqTo2GklLU_Q5tog',
]

describe('social and streaming site params', () => {
  it.each(socialSiteLinks)('should strip %s', (value, expected) => {
    expect(purifyUrl(value)).toBe(expected)
  })

  it.each(socialSiteForeignLinks)('should keep %s', (value) => {
    expect(purifyUrl(value)).toBe(value)
  })

  it('should keep s on X when it is no app code', () => {
    const value = 'https://twitter.com/search?q=feeds&s=typd'

    expect(purifyUrl(value)).toBe(value)
  })

  it('should keep t on X when it is no share id', () => {
    const value = 'https://x.com/WhiteHouse/status/2032821840633077851?t=27s'

    expect(purifyUrl(value)).toBe(value)
  })
})

describe('Zara image url', () => {
  it('should keep ts', () => {
    const value =
      'https://static.zara.net/photos///2020/I/0/1/p/3739/207/707/2/w/1730/3739207707_1_1_1.jpg?ts=1602686209817'

    expect(purifyUrl(value)).toBe(value)
  })

  it('should strip other tracking params', () => {
    const value =
      'https://static.zara.net/photos///2020/I/0/1/p/3739/207/707/2/w/1730/3739207707_1_1_1.jpg?ts=1602686209817&fbclid=abc'
    const expected =
      'https://static.zara.net/photos///2020/I/0/1/p/3739/207/707/2/w/1730/3739207707_1_1_1.jpg?ts=1602686209817'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should strip ts from the same path on another host', () => {
    const value =
      'https://static.example.com/photos///2020/I/0/1/p/3739/207/707/2/w/1730/3739207707_1_1_1.jpg?ts=1602686209817'
    const expected =
      'https://static.example.com/photos///2020/I/0/1/p/3739/207/707/2/w/1730/3739207707_1_1_1.jpg'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should strip ts on a host that only starts with the image host', () => {
    const value =
      'https://static.zara.net.example.com/photos///2020/I/0/1/p/3739/207/707/2/w/1730/3739207707_1_1_1.jpg?ts=1602686209817'
    const expected =
      'https://static.zara.net.example.com/photos///2020/I/0/1/p/3739/207/707/2/w/1730/3739207707_1_1_1.jpg'

    expect(purifyUrl(value)).toBe(expected)
  })
})

const shopSiteLinks: Array<[string, string]> = [
  [
    'https://www.tiktok.com/@nbcsnl/video/7612199156274220318?_r=1&_t=ZT-94Kq95YyDrZ',
    'https://www.tiktok.com/@nbcsnl/video/7612199156274220318',
  ],
  [
    'https://www.tiktok.com/@juvenile0498/video/7603033800972471565?is_from_webapp=1&sender_device=pc&web_id=7322976963333031467',
    'https://www.tiktok.com/@juvenile0498/video/7603033800972471565',
  ],
  [
    'https://www.tiktok.com/@nikaleverett?language=en&sec_uid=MS4wLjABAAAAnsAwLTM421hjORD5q1g8Q87jJVUarpkI6ApBpQvLBwKOmvdUIoIYMspeQhrub5Bg&u_code=d5hc0jal5d9ima&tt_from=copy',
    'https://www.tiktok.com/@nikaleverett?language=en',
  ],
  [
    'https://www.tiktok.com/@cafecomhumor?_d=secCgsIARCbDRgBIAMoARI%2BCjzrMFKwjGVPJ0TYcenLOaavmuOwK90LGPQu39zMUUrJ&language=pt&share_author_id=6762966011353302021',
    'https://www.tiktok.com/@cafecomhumor?language=pt',
  ],
  [
    'https://vt.tiktok.com/ZSJ5vQ2dK/?share_app_id=1180&share_link_id=63e10460-0818-4ace-9089-be173f16bd53',
    'https://vt.tiktok.com/ZSJ5vQ2dK/',
  ],
  [
    'https://www.bilibili.com/video/BV1K8411g73G/?buvid=e4f6f8f0238c03e6fdfe172f24a36c9b&p=1&share_medium=iphone&share_plat=ios&share_session_id=12852A2F-FAF5-4D4A-8A40-E7EA009AF613&share_source=WEIXIN&share_tag=s_i&unique_k=EZPI5YY&vd_source=be8cc7ad1f2ca2ecfe0974b0e3c43dd0',
    'https://www.bilibili.com/video/BV1K8411g73G/?p=1',
  ],
  [
    'https://www.bilibili.com/video/BV1Gt411S77z?from=search&seid=940795834031220443',
    'https://www.bilibili.com/video/BV1Gt411S77z?from=search',
  ],
  [
    'https://search.bilibili.com/all?keyword=sv-9&from_source=webtop_search&spm_id_from=333.1007&search_source=5',
    'https://search.bilibili.com/all?keyword=sv-9&search_source=5',
  ],
  [
    'https://ja.aliexpress.com/item/32823152169.html?gps-id=pcDetailBottomMoreThisSeller&scm=1007.13339.146401.0&scm_id=1007.13339.146401.0&scm-url=1007.13339.146401.0&pvid=5acf3775-da1c-46d8-8d75-7fa95d829f70',
    'https://ja.aliexpress.com/item/32823152169.html?pvid=5acf3775-da1c-46d8-8d75-7fa95d829f70',
  ],
  [
    'https://www.aliexpress.com/item/32914287596.html?ws_ab_test=searchweb0_0,searchweb201602_5,searchweb201603_53&btsid=8440bd23-c752-4c23-b5aa-b4ed9ed64a4a',
    'https://www.aliexpress.com/item/32914287596.html',
  ],
  [
    'https://www.aliexpress.us/item/3256803424019097.html?algo_exp_id=92955158-a047-4005-8220-46db92c9d103-0&pdp_npi=6%40dis!USD!4.16!3.94&curPageLogUid=EEpqCxZbIivf',
    'https://www.aliexpress.us/item/3256803424019097.html?pdp_npi=6%40dis!USD!4.16!3.94',
  ],
  [
    'https://aliexpress.ru/item/32914287596.html?scm=1007.13339.146401.0',
    'https://aliexpress.ru/item/32914287596.html',
  ],
  [
    'https://www.aliexpress.com/item/32808519179.html?aff_platform=link-c-tool&scm=1007.23534.123999.0',
    'https://www.aliexpress.com/item/32808519179.html?aff_platform=link-c-tool',
  ],
  [
    'https://detail.tmall.com/item.htm?id=578514300254&ali_refid=a3_430583_1006:1105378497:N:ASzrj8eOrwJRsFtxwh1nvEwkC&ali_trackid=1_fcb5e4b92819b9fb7f2759b07672a994',
    'https://detail.tmall.com/item.htm?id=578514300254&ali_trackid=1_fcb5e4b92819b9fb7f2759b07672a994',
  ],
  [
    'https://item.taobao.com/item.htm?id=596780714630&scm=1007.12144.95220.42296_0_0&pvid=35859851-c214-40ed-8ddf-a66b512d8890&utparam=%7B%22x_pos%22%3A2%7D',
    'https://item.taobao.com/item.htm?id=596780714630',
  ],
  [
    'https://item.taobao.com/item.htm?ut_sk=1.WsXYA3ZpCgkDANqecCQhks8V_21380790_1652609153195.Copy.ShareGlobalNavigation_1&id=674476913388&sp_tk=Yll1MzI5R1B0T1M%3D&cpp=1',
    'https://item.taobao.com/item.htm?id=674476913388&sp_tk=Yll1MzI5R1B0T1M%3D',
  ],
  [
    'https://www.etsy.com/es/listing/1099215342/coleccion-wonderlandompi-sellos-extra?click_key=f9171bbdedb6b2a53f4f130f52214fc45157a03c%3A1099215342&pro=1',
    'https://www.etsy.com/es/listing/1099215342/coleccion-wonderlandompi-sellos-extra?pro=1',
  ],
  [
    'https://www.walmart.com/ip/Novogratz-Cache-Metal-Rolling-Cart-Orange/304697159?athcpid=304697159&athpgid=athenaItemPage&athcgid=null&athznid=PWVUB&athieid=v0&athstid=CS004&athguid=572c4b8d-008-1783883c4b354b&athancid=null&athena=true',
    'https://www.walmart.com/ip/Novogratz-Cache-Metal-Rolling-Cart-Orange/304697159?athena=true',
  ],
  [
    'https://www.walmart.com/shop/deals/announce?athAsset=eyJhdGhjcGlkIjoiMzBmNjc5NjIifQ==&athena=true',
    'https://www.walmart.com/shop/deals/announce?athena=true',
  ],
  [
    'https://www.walmart.ca/en/ip/16345324872?classType=REGULAR&athbdg=L1800',
    'https://www.walmart.ca/en/ip/16345324872?classType=REGULAR',
  ],
]

const shopSiteForeignLinks = [
  'https://example.com/item?_r=1&_t=ZT-94Kq95YyDrZ&web_id=7322976963333031467&u_code=d5hc0jal5d9ima',
  'https://example.com/item?from_source=webtop_search&spm_id_from=333.1007',
  'https://example.com/item?is_from_webapp=1&sender_device=pc',
  'https://example.com/item?share_app_id=1180&share_author_id=6762966011353302021',
  'https://example.com/item?share_medium=iphone&share_source=WEIXIN&seid=940795834031220443',
  'https://example.com/item?scm=1007.13339.146401.0&btsid=8440bd23&algo_exp_id=92955158',
  'https://example.com/item?pvid=35859851-c214-40ed-8ddf-a66b512d8890&cpp=1&ut_sk=1.WsXYA3Zp',
  'https://example.com/item?click_key=f9171bbdedb6b2a53f4f130f52214fc45157a03c',
  'https://example.com/item?athcpid=304697159&athbdg=L1800',
  'https://m.tiktok.com/h5/share/usr/6764537237507441669.html?sec_uid=MS4wLjABAAAAknSJJIWehVyj_YodsegjmkzhsiqCjf09Adsf8awWcsiRA9N3G7KKbTvrK03tDzCE',
  'https://s.click.taobao.com/t?e=m%3D2%26s%3DyO9jlKzcxlwcQipKwQzePOeEDrYVVa64&pvid=10_120.239.178.6_72377_1512026724825',
  'https://uland.taobao.com/coupon/edetail?e=yO9jlKzcxlwcQipK&scm=1007.15348.115058.0',
  'https://s.click.aliexpress.com/e/_AquJME?scm=1007.23534.123999.0',
  'https://notaliexpress.com/item/32914287596.html?scm=1007.13339.146401.0',
  'https://aliexpress.com.example.com/item/32914287596.html?scm=1007.13339.146401.0',
  'https://nottaobao.com/item.htm?id=596780714630&cpp=1',
  'https://taobao.com.example.com/item.htm?id=596780714630&cpp=1',
  'https://notbilibili.com/video/BV1Gt411S77z?seid=940795834031220443',
  'https://bilibili.com.example.com/video/BV1Gt411S77z?seid=940795834031220443',
]

describe('shop and short video site params', () => {
  it.each(shopSiteLinks)('should strip %s', (value, expected) => {
    expect(purifyUrl(value)).toBe(expected)
  })

  it.each(shopSiteForeignLinks)('should keep %s', (value) => {
    expect(purifyUrl(value)).toBe(value)
  })
})

describe('Glue Up click url', () => {
  it('should keep the ts its signature covers', () => {
    const value =
      'https://app.glueup.com/track/rd?type=campaign&lid=21&tracking_id=[trackingId]&redirect_url=https%3A%2F%2Fexample.com%2F&ts=1729680108&ps=OWVuenR0Rm95Z0tVYjVBOEd0Uk9GTGZ4QVhuQkcrcjM0TG00eS9tRnM1Z2xpdGEvcmFJVWNqU0tvQjN1aDdtaA=='

    expect(purifyUrl(value)).toBe(value)
  })

  it('should keep ts on the subdomain of an organization', () => {
    const value =
      'https://satsa.glueup.com/track/rd?type=campaign&redirect_url=https%3A%2F%2Fexample.com%2F&ts=1784796402&ps=cGFxNDFBd1RIRGdCNmxyR3pWY09CbjdrTUhGSnhBVDk2M'

    expect(purifyUrl(value)).toBe(value)
  })

  it('should strip other tracking params', () => {
    const value =
      'https://app.glueup.com/track/rd?redirect_url=https%3A%2F%2Fexample.com%2F&ts=1729680108&ps=OWVuenR0Rm95&fbclid=abc'
    const expected =
      'https://app.glueup.com/track/rd?redirect_url=https%3A%2F%2Fexample.com%2F&ts=1729680108&ps=OWVuenR0Rm95'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should strip ts on a host that only ends in the same letters', () => {
    const value = 'https://notglueup.com/track/rd?ts=1729680108'
    const expected = 'https://notglueup.com/track/rd'

    expect(purifyUrl(value)).toBe(expected)
  })
})

describe('iContact click url', () => {
  it('should keep the cfid its signature covers', () => {
    const value =
      'https://click.icptrack.com/icp/rclick.php?cid=321494&mid=869021&destination=https%3A%2F%2Fexample.com%2F&cfid=96178&vh=913a3c56c4f1c2a3e6555389a859e6ea6d7b04542b73d1482797d617e16672cc'

    expect(purifyUrl(value)).toBe(value)
  })

  it('should keep cfid on the numbered host of an account', () => {
    const value =
      'https://click-545690.icptrack.com/icp/rclick.php?cid=545690&mid=693944&destination=https%3A%2F%2Fexample.com%2F&cfid=3237&vh=b11b8c0ff57dce384d119efcbaef3dffb627b09fbc68a8392eba164dcc56406d'

    expect(purifyUrl(value)).toBe(value)
  })

  it('should strip other tracking params', () => {
    const value =
      'https://click.icptrack.com/icp/rclick.php?destination=https%3A%2F%2Fexample.com%2F&cfid=96178&vh=913a3c56&fbclid=abc'
    const expected =
      'https://click.icptrack.com/icp/rclick.php?destination=https%3A%2F%2Fexample.com%2F&cfid=96178&vh=913a3c56'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should strip cfid on a host that only ends in the same letters', () => {
    const value = 'https://noticptrack.com/icp/rclick.php?cfid=96178'
    const expected = 'https://noticptrack.com/icp/rclick.php'

    expect(purifyUrl(value)).toBe(expected)
  })
})

describe('Alibaba DirectMail click url', () => {
  it('should keep ts on a click url', () => {
    const value =
      'https://dm-cn.aliyuncs.com/trace/v1/report?bid=2546032&env=600000333590607418&extra=1-&mac=449735&mf=info%40e.example.com&msgid=c29c9133-14cf-4876-9610-962b2835b3e8%40alibaba.com&sac=0&tag=LED&tid=2546032&to=reader%40example.org&tpl=&ts=1783913769&type=0&url=http%3A%2F%2Fwww.example.com%2F&v=1.0&sign=fed82fcd6b69c59fe6c6d8c46b34cfb4&urlts=1783913802'

    expect(purifyUrl(value)).toBe(value)
  })

  it('should keep ts on a click url on the www host', () => {
    const value =
      'https://www.dm-cn.aliyuncs.com/trace/v1/report?ts=1783913769&url=http%3A%2F%2Fwww.example.com%2F&sign=fed82fcd6b69c59fe6c6d8c46b34cfb4'

    expect(purifyUrl(value)).toBe(value)
  })

  it('should strip other tracking params from a click url', () => {
    const value =
      'https://dm-cn.aliyuncs.com/trace/v1/report?ts=1783913769&url=http%3A%2F%2Fwww.example.com%2F&fbclid=abc&sign=fed82fcd6b69c59fe6c6d8c46b34cfb4'
    const expected =
      'https://dm-cn.aliyuncs.com/trace/v1/report?ts=1783913769&url=http%3A%2F%2Fwww.example.com%2F&sign=fed82fcd6b69c59fe6c6d8c46b34cfb4'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should strip a param whose name only contains ts from a click url', () => {
    const value =
      'https://dm-cn.aliyuncs.com/trace/v1/report?ts=1783913769&url=http%3A%2F%2Fwww.example.com%2F&hsa_ts=1783913769'
    const expected =
      'https://dm-cn.aliyuncs.com/trace/v1/report?ts=1783913769&url=http%3A%2F%2Fwww.example.com%2F'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should strip ts on a subdomain of the click host', () => {
    const value =
      'https://cdn.dm-cn.aliyuncs.com/trace/v1/report?ts=1783913769&url=http%3A%2F%2Fwww.example.com%2F'
    const expected =
      'https://cdn.dm-cn.aliyuncs.com/trace/v1/report?url=http%3A%2F%2Fwww.example.com%2F'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should keep ts on another path of the click host', () => {
    const value =
      'https://dm-cn.aliyuncs.com/trace/v1/reports?ts=1783913769&url=http%3A%2F%2Fwww.example.com%2F'

    expect(purifyUrl(value)).toBe(value)
  })
})

// Keeps a value only when it names the url's own host, to see which host an entry receives.
const isOwnHost: TrackingValueTest = (value, host) => {
  return value === host
}

describe('tracking entry', () => {
  it('should strip an entry with a name alone on every host', () => {
    const value = 'https://example.com/post?utm_source=feed&id=42'
    const trackingParams: Array<TrackingParam> = [{ name: 'utm_source' }]
    const expected = 'https://example.com/post?id=42'

    expect(stripTrackingParams(value, trackingParams)).toBe(expected)
  })

  it('should strip an entry with a name pattern alone on every host', () => {
    const value = 'https://example.com/post?session_a=1&id=42'
    const trackingParams: Array<TrackingParam> = [{ name: sessionParamRegex }]
    const expected = 'https://example.com/post?id=42'

    expect(stripTrackingParams(value, trackingParams)).toBe(expected)
  })

  it('should strip a param whose value matches the value pattern', () => {
    const value = 'https://example.com/post?sid=0123456789abcdef0123456789abcdef&id=42'
    const trackingParams: Array<TrackingParam> = [{ name: 'sid', value: longHexRegex }]
    const expected = 'https://example.com/post?id=42'

    expect(stripTrackingParams(value, trackingParams)).toBe(expected)
  })

  it('should keep a param whose value fails the value pattern', () => {
    const value = 'https://example.com/rss?sid=46551'
    const trackingParams: Array<TrackingParam> = [{ name: 'sid', value: longHexRegex }]

    expect(stripTrackingParams(value, trackingParams)).toBe(value)
  })

  it('should test the decoded value', () => {
    const value = 'https://example.com/post?from=example%2Ecom'
    const trackingParams: Array<TrackingParam> = [{ name: 'from', value: isOwnHost }]
    const expected = 'https://example.com/post'

    expect(stripTrackingParams(value, trackingParams)).toBe(expected)
  })

  it('should pass the host without www to a value test', () => {
    const value = 'https://www.example.com/post?from=example.com'
    const trackingParams: Array<TrackingParam> = [{ name: 'from', value: isOwnHost }]
    const expected = 'https://www.example.com/post'

    expect(stripTrackingParams(value, trackingParams)).toBe(expected)
  })

  it('should test an empty value for a param with no equals sign', () => {
    const value = 'https://example.com/post?sid&id=42'
    const trackingParams: Array<TrackingParam> = [{ name: 'sid', value: longHexRegex }]

    expect(stripTrackingParams(value, trackingParams)).toBe(value)
  })

  it('should strip a param on a listed host', () => {
    const value = 'https://shop.example/item?from=list&id=42'
    const trackingParams: Array<TrackingParam> = [{ name: 'from', hosts: ['shop.example'] }]
    const expected = 'https://shop.example/item?id=42'

    expect(stripTrackingParams(value, trackingParams)).toBe(expected)
  })

  it('should keep a param on a host not listed', () => {
    const value = 'https://example.com/item?from=list&id=42'
    const trackingParams: Array<TrackingParam> = [{ name: 'from', hosts: ['shop.example'] }]

    expect(stripTrackingParams(value, trackingParams)).toBe(value)
  })

  it('should strip a param on the www form of a listed host', () => {
    const value = 'https://www.shop.example/item?from=list&id=42'
    const trackingParams: Array<TrackingParam> = [{ name: 'from', hosts: ['shop.example'] }]
    const expected = 'https://www.shop.example/item?id=42'

    expect(stripTrackingParams(value, trackingParams)).toBe(expected)
  })

  it('should strip a param on any host of a host list', () => {
    const value = 'https://store.example/item?from=list&id=42'
    const trackingParams: Array<TrackingParam> = [
      { name: 'from', hosts: ['shop.example', 'store.example'] },
    ]
    const expected = 'https://store.example/item?id=42'

    expect(stripTrackingParams(value, trackingParams)).toBe(expected)
  })

  it('should strip a param on a host matching the host pattern', () => {
    const value = 'https://m.shop.example/item?from=list&id=42'
    const trackingParams: Array<TrackingParam> = [{ name: 'from', hosts: shopHostRegex }]
    const expected = 'https://m.shop.example/item?id=42'

    expect(stripTrackingParams(value, trackingParams)).toBe(expected)
  })

  it('should keep a param on a host failing the host pattern', () => {
    const value = 'https://myshop.example/item?from=list&id=42'
    const trackingParams: Array<TrackingParam> = [{ name: 'from', hosts: shopHostRegex }]

    expect(stripTrackingParams(value, trackingParams)).toBe(value)
  })

  it('should strip a param on a host listed in uppercase', () => {
    const value = 'https://shop.example/item?from=list&id=42'
    const trackingParams: Array<TrackingParam> = [{ name: 'from', hosts: ['Shop.example'] }]
    const expected = 'https://shop.example/item?id=42'

    expect(stripTrackingParams(value, trackingParams)).toBe(expected)
  })

  it('should strip a param on a host listed in Unicode', () => {
    const value = 'https://xn--bcher-kva.example/item?from=list&id=42'
    const trackingParams: Array<TrackingParam> = [{ name: 'from', hosts: ['bücher.example'] }]
    const expected = 'https://xn--bcher-kva.example/item?id=42'

    expect(stripTrackingParams(value, trackingParams)).toBe(expected)
  })

  it('should strip a param on the bare form of a host listed with www', () => {
    const value = 'https://shop.example/item?from=list&id=42'
    const trackingParams: Array<TrackingParam> = [{ name: 'from', hosts: ['www.shop.example'] }]
    const expected = 'https://shop.example/item?id=42'

    expect(stripTrackingParams(value, trackingParams)).toBe(expected)
  })

  it('should strip a param on a www host matching a host pattern with www', () => {
    const value = 'https://www.shop.example/item?from=list&id=42'
    const trackingParams: Array<TrackingParam> = [{ name: 'from', hosts: wwwShopHostRegex }]
    const expected = 'https://www.shop.example/item?id=42'

    expect(stripTrackingParams(value, trackingParams)).toBe(expected)
  })

  it('should test a value holding a legacy-charset escape as written', () => {
    const value = 'https://example.com/post?from=b%FCcher.example&id=42'
    const trackingParams: Array<TrackingParam> = [{ name: 'from', value: legacyFromRegex }]
    const expected = 'https://example.com/post?id=42'

    expect(stripTrackingParams(value, trackingParams)).toBe(expected)
  })

  it('should test a value with a plus read as a space', () => {
    const value = 'https://example.com/post?from=a+b&id=42'
    const trackingParams: Array<TrackingParam> = [{ name: 'from', value: spacedFromRegex }]
    const expected = 'https://example.com/post?id=42'

    expect(stripTrackingParams(value, trackingParams)).toBe(expected)
  })

  it('should keep a param matching the value pattern on a host not listed', () => {
    const value = 'https://example.com/post?sid=0123456789abcdef0123456789abcdef'
    const trackingParams: Array<TrackingParam> = [
      { name: 'sid', value: longHexRegex, hosts: ['shop.example'] },
    ]

    expect(stripTrackingParams(value, trackingParams)).toBe(value)
  })

  it('should drop the whole query on a host with a pattern matching every name', () => {
    const value = 'https://shop.example/item?from=list&id=42'
    const trackingParams: Array<TrackingParam> = [{ name: everyNameRegex, hosts: ['shop.example'] }]
    const expected = 'https://shop.example/item'

    expect(stripTrackingParams(value, trackingParams)).toBe(expected)
  })

  it('should keep only the names a negative lookahead excludes', () => {
    const value = 'https://shop.example/item?from=list&id=42&user=7'
    const trackingParams: Array<TrackingParam> = [{ name: exceptIdRegex, hosts: ['shop.example'] }]
    const expected = 'https://shop.example/item?id=42'

    expect(stripTrackingParams(value, trackingParams)).toBe(expected)
  })

  it('should keep a signed query whole on a host whose entry drops every name', () => {
    const value = 'https://shop.example/item?from=list&id=42&signature=abc'
    const trackingParams: Array<TrackingParam> = [{ name: everyNameRegex, hosts: ['shop.example'] }]

    expect(stripTrackingParams(value, trackingParams)).toBe(value)
  })
})

describe('isTrackingParam', () => {
  it('should answer true for a default param', () => {
    expect(isTrackingParam('fbclid', 'abc', 'example.com')).toBe(true)
  })

  it('should answer false for a param no list holds', () => {
    expect(isTrackingParam('id', '42', 'example.com')).toBe(false)
  })

  it('should match the name in any case', () => {
    expect(isTrackingParam('FBCLID', 'abc', 'example.com')).toBe(true)
  })

  it('should leave out the opt-in categories by default', () => {
    expect(isTrackingParam('utm_source', 'feed', 'example.com')).toBe(false)
  })

  it('should use the list it is given', () => {
    expect(isTrackingParam('utm_source', 'feed', 'example.com', campaignParams)).toBe(true)
  })

  it('should test the value of an entry', () => {
    const trackingParams: Array<TrackingParam> = [{ name: 'sid', value: longHexRegex }]

    expect(isTrackingParam('sid', '46551', 'example.com', trackingParams)).toBe(false)
  })

  it('should test an undefined value as empty', () => {
    const trackingParams: Array<TrackingParam> = [{ name: 'flag', value: emptyRegex }]

    expect(isTrackingParam('flag', undefined, 'example.com', trackingParams)).toBe(true)
  })

  it('should match a listed host given with www', () => {
    const trackingParams: Array<TrackingParam> = [{ name: 'from', hosts: ['shop.example'] }]

    expect(isTrackingParam('from', 'list', 'www.shop.example', trackingParams)).toBe(true)
  })

  it('should match a listed host given in uppercase', () => {
    const trackingParams: Array<TrackingParam> = [{ name: 'from', hosts: ['shop.example'] }]

    expect(isTrackingParam('from', 'list', 'SHOP.example', trackingParams)).toBe(true)
  })

  it('should match a listed host given with a trailing dot', () => {
    const trackingParams: Array<TrackingParam> = [{ name: 'from', hosts: ['shop.example'] }]

    expect(isTrackingParam('from', 'list', 'shop.example.', trackingParams)).toBe(true)
  })

  it('should answer through a query param predicate taking the url', () => {
    const trackingParams: Array<TrackingParam> = [{ name: 'from', hosts: ['shop.example'] }]
    const isQueryParamTracking = (name: string, value: string | undefined, url: URL): boolean => {
      return isTrackingParam(name, value, url.hostname, trackingParams)
    }
    const value = new URL('https://www.shop.example/item?from=list')

    expect(isQueryParamTracking('from', 'list', value)).toBe(true)
  })

  it('should match a self-referral ref on a hostname given in Unicode', () => {
    expect(isTrackingParam('ref', 'bücher.example', 'bücher.example')).toBe(true)
  })

  it('should match a host listed in Punycode on a hostname given in Unicode', () => {
    const trackingParams: Array<TrackingParam> = [
      { name: 'from', hosts: ['xn--bcher-kva.example'] },
    ]

    expect(isTrackingParam('from', 'list', 'bücher.example', trackingParams)).toBe(true)
  })

  it('should match an entry that excludes hosts on an empty hostname', () => {
    expect(isTrackingParam('ts', '1783913769', '')).toBe(true)
  })

  it('should match an entry that excludes hosts on a hostname that does not parse', () => {
    expect(isTrackingParam('ts', '1783913769', 'not a host')).toBe(true)
  })

  it('should not match a listed host on a hostname that does not parse', () => {
    const trackingParams: Array<TrackingParam> = [{ name: 'from', hosts: ['shop example'] }]

    expect(isTrackingParam('from', 'list', 'shop example', trackingParams)).toBe(false)
  })
})

describe('session ids', () => {
  it('should strip PHPSESSID', () => {
    const value =
      'https://forum.example.com/index.php?PHPSESSID=3f01a9a50ab99bff744317fc3cb0b92b&topic=2590.40'
    const expected = 'https://forum.example.com/index.php?topic=2590.40'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should strip JSESSIONID from the query', () => {
    const value =
      'https://example.com/rss/news.shtml?jsessionid=02B4978C7CE0C25C878D034E5DF9C9DD&id=7'
    const expected = 'https://example.com/rss/news.shtml?id=7'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should strip a classic ASP session id', () => {
    const value = 'https://example.com/page.asp?ASPSESSIONIDQASTCRBA=MEJFLHPDNDGKOEOAJCMBNEKP&id=7'
    const expected = 'https://example.com/page.asp?id=7'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should strip CFID and CFTOKEN', () => {
    const value = 'https://example.com/doc.pdf?key1=1281671&CFID=11714&CFTOKEN=34558592'
    const expected = 'https://example.com/doc.pdf?key1=1281671'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should strip corrid from an OpenTable link', () => {
    const value =
      'https://www.opentable.com/r/open-palette-dallas?corrid=0a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d'
    const expected = 'https://www.opentable.com/r/open-palette-dallas'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should strip a session-shaped sid', () => {
    const value = 'https://example.com/search?sid=46a3f0c2e8b1d4f6a9c3e5b7d1f2a4c6&city=7'
    const expected = 'https://example.com/search?city=7'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should strip a session-shaped sid followed by a second question mark', () => {
    const value = 'https://example.com/search?sid=46a3f0c2e8b1d4f6a9c3e5b7d1f2a4c6?city=7'
    const expected = 'https://example.com/search'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should keep a short sid', () => {
    const value = 'https://example.com/rss?sid=46551'

    expect(purifyUrl(value)).toBe(value)
  })

  it('should keep a CJ SubID without a digit', () => {
    const value =
      'https://www.example.com/click-3471301-13819538?sid=SeafoodChorizePaellaRecipeStaubDoubleHandleFryPan&url=https%3A%2F%2Fshop.example.com%2Fpan'

    expect(purifyUrl(value)).toBe(value)
  })

  it('should strip a 26-character PHP session id as sid', () => {
    const value = 'https://example.com/index.php?sid=qd860jvhk9vphrslp7a9932kgd&topic=7'
    const expected = 'https://example.com/index.php?topic=7'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should keep a WordFly link id as sid', () => {
    const value =
      'https://e.wordfly.com/click?sid=MTYxNV8xMjgyXzEyOTg5XzcxMjk&l=35c0be22-8f19-f111-a844-0050569d715d'

    expect(purifyUrl(value)).toBe(value)
  })

  it('should keep the map id of a Yandex map as sid', () => {
    const value =
      'https://api-maps.yandex.ru/services/constructor/1.0/js/?sid=NXO6Wc2eRtU7sAnaJ5lLE3ibD62rfnGl&width=600&height=450'

    expect(purifyUrl(value)).toBe(value)
  })

  it('should keep a sid of capital hex', () => {
    const value = 'https://example.com/dirmod.asp?sid=0477683E4046471488BD7BAC8DCFB004&tier=3'

    expect(purifyUrl(value)).toBe(value)
  })

  it('should keep a sid of 25 characters', () => {
    const value = 'https://example.com/rss?sid=46a3f0c2e8b1d4f6a9c3e5b7d'

    expect(purifyUrl(value)).toBe(value)
  })
})

describe('cache busters', () => {
  it('should strip a millisecond timestamp', () => {
    const value = 'https://example.com/feed?id=7&timestamp=1699999999999'
    const expected = 'https://example.com/feed?id=7'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should keep a timestamp in whole seconds of a video', () => {
    const value = 'https://fathom.video/share/abc123?timestamp=137'

    expect(purifyUrl(value)).toBe(value)
  })

  it('should keep a timestamp in seconds with a fraction', () => {
    const value = 'https://open.substack.com/pub/example/p/episode?timestamp=2493.0'

    expect(purifyUrl(value)).toBe(value)
  })

  it('should keep a ts in whole seconds of a recording', () => {
    const value = 'https://www.rev.com/app/transcript/abc123/o/def456?ts=145'

    expect(stripTrackingParams(value)).toBe(value)
  })

  it('should keep a ts in seconds with a fraction', () => {
    const value = 'https://www.rev.com/app/transcript/abc123/o/def456?ts=1454.45'

    expect(stripTrackingParams(value)).toBe(value)
  })

  it('should strip a random fraction in ts', () => {
    const value = 'https://example.com/photo.jpg?id=7&ts=0.9009707564409746'
    const expected = 'https://example.com/photo.jpg?id=7'

    expect(stripTrackingParams(value)).toBe(expected)
  })

  it('should strip a fractional timestamp ts', () => {
    const value = 'https://example.com/feed?id=7&ts=1782597425.17810722'
    const expected = 'https://example.com/feed?id=7'

    expect(stripTrackingParams(value)).toBe(expected)
  })

  it('should strip a timestamp ts', () => {
    const value = 'https://example.com/feed?id=7&ts=1746842972'
    const expected = 'https://example.com/feed?id=7'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should strip a millisecond timestamp _', () => {
    const value = 'https://example.com/feed?id=7&_=1699999999999'
    const expected = 'https://example.com/feed?id=7'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should strip a hex cb', () => {
    const value = 'https://example.com/feed?id=7&cb=8f3a2c'
    const expected = 'https://example.com/feed?id=7'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should strip a fractional timestamp _', () => {
    const value = 'https://example.com/enclosure/episode.mp3?_=1782597425.17810722'
    const expected = 'https://example.com/enclosure/episode.mp3'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should strip a random fraction cb', () => {
    const value = 'https://example.com/data.js.php?d=2012-8-27&cb=0.15384303485766682'
    const expected = 'https://example.com/data.js.php?d=2012-8-27'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should strip an empty ts', () => {
    const value = 'https://example.com/feed?id=7&ts='
    const expected = 'https://example.com/feed?id=7'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should strip a cb without a value', () => {
    const value = 'https://example.com/profile/page.html?cb'
    const expected = 'https://example.com/profile/page.html'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should keep a ts with two decimal parts', () => {
    const value = 'https://example.com/feed?id=7&ts=1.2.3'

    expect(purifyUrl(value)).toBe(value)
  })

  it('should keep a ts selecting the content type', () => {
    const value = 'https://example.com/rss/feed/comments?tc=content&ts=posts&ti=5124'

    expect(purifyUrl(value)).toBe(value)
  })

  it('should strip the base64 cb of an EveryAction email archive', () => {
    const value =
      'https://prod.cdn.everyaction.com/emails/van/EA/1/2/abc_archive?cb=MTc5MDY5MzA5NDAzMg=='
    const expected = 'https://prod.cdn.everyaction.com/emails/van/EA/1/2/abc_archive'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should keep a base64 cb on another host', () => {
    const value = 'https://example.com/emails/abc_archive?cb=MTc5MDY5MzA5NDAzMg=='

    expect(purifyUrl(value)).toBe(value)
  })

  it('should keep a JSONP callback cb', () => {
    const value = 'https://example.com/translate_a/element.js?cb=googleTranslateElementInit'

    expect(purifyUrl(value)).toBe(value)
  })

  it('should keep a ts word made only of hex letters', () => {
    const value = 'https://example.com/menu?ts=feed'

    expect(purifyUrl(value)).toBe(value)
  })

  it('should keep a cb word made only of hex letters', () => {
    const value = 'https://example.com/menu?cb=cafe'

    expect(purifyUrl(value)).toBe(value)
  })

  it('should strip a hex ts starting with letters', () => {
    const value = 'https://example.com/feed?id=7&ts=cafe12ab'
    const expected = 'https://example.com/feed?id=7'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should keep a word preview', () => {
    const value = 'https://example.com/kp/card?asin=B0C1234567&preview=inline'

    expect(purifyUrl(value)).toBe(value)
  })

  it('should keep a preview word made only of hex letters', () => {
    const value = 'https://example.com/font?preview=face'

    expect(purifyUrl(value)).toBe(value)
  })

  it('should keep an empty preview', () => {
    const value = 'https://example.com/post?p=42&preview='

    expect(purifyUrl(value)).toBe(value)
  })

  it('should strip a numeric preview', () => {
    const value = 'https://example.com/post?p=42&preview=1'
    const expected = 'https://example.com/post?p=42'

    expect(purifyUrl(value)).toBe(expected)
  })
})

describe('path params', () => {
  it('should strip a jsessionid path param', () => {
    const value = 'https://example.com/site/Donation2;jsessionid=00000000.app20023b?idb=682725718'
    const expected = 'https://example.com/site/Donation2?idb=682725718'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should strip an uppercase JSESSIONID path param', () => {
    const value = 'https://example.com/servlets/ProductServlet;JSESSIONID=07BCD08E5B349EC6'
    const expected = 'https://example.com/servlets/ProductServlet'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should keep a path param no list holds', () => {
    const value = 'https://example.com/map;lat=52.1;lon=21.0'

    expect(purifyUrl(value)).toBe(value)
  })

  it('should strip only the listed path param among others', () => {
    const value = 'https://example.com/page;jsessionid=ABC123;lang=en'
    const expected = 'https://example.com/page;lang=en'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should strip a path param inside the path', () => {
    const value = 'https://example.com/shop;jsessionid=ABC123/item/42'
    const expected = 'https://example.com/shop/item/42'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should keep a path param a non-session literal names', () => {
    const value = 'https://example.com/a;fbclid=1;x=2/b'

    expect(purifyUrl(value)).toBe(value)
  })

  it('should strip a CFID path param', () => {
    const value = 'https://example.com/page.cfm;CFID=11714;CFTOKEN=34558592?id=7'
    const expected = 'https://example.com/page.cfm?id=7'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should keep a path param whose entry tests the value', () => {
    const value = 'https://example.com/page;sid=46a3f0c2e8b1d4f6a9c3e5b7d1f2a4c6'

    expect(purifyUrl(value)).toBe(value)
  })

  it('should keep a path param with a custom list lacking it', () => {
    const value = 'https://example.com/page;jsessionid=ABC123'

    expect(stripTrackingParams(value, ['utm_source'])).toBe(value)
  })

  it('should keep the path of a signed url whole', () => {
    const value = 'https://cdn.example.com/file;jsessionid=ABC123?Signature=abc'

    expect(purifyUrl(value)).toBe(value)
  })

  it('should unwrap a wrapper whose path carries a jsessionid', () => {
    const value =
      'https://community.example.com/external-link.jspa;jsessionid=ABC123?url=https%3A%2F%2Fexample.org%2Fpage'
    const expected = 'https://example.org/page'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should unwrap a wrapper whose path carries a jsessionid with no tracking params', () => {
    const value =
      'https://community.example.com/external-link.jspa;jsessionid=ABC123?url=https%3A%2F%2Fexample.org%2Fpage'
    const expected = 'https://example.org/page'

    expect(purifyUrl(value, { trackingParams: [] })).toBe(expected)
  })

  it('should keep a jsessionid on the target with no tracking params', () => {
    const value =
      'https://community.example.com/external-link.jspa;jsessionid=ABC123?url=https%3A%2F%2Fexample.org%2Fpage%3Bjsessionid%3DDEF456'
    const expected = 'https://example.org/page;jsessionid=DEF456'

    expect(purifyUrl(value, { trackingParams: [] })).toBe(expected)
  })

  it('should unwrap a nested wrapper whose path carries a jsessionid', () => {
    const value =
      'https://www.google.com/url?q=https%3A%2F%2Fcommunity.example.com%2Fexternal-link.jspa%3Bjsessionid%3DABC123%3Furl%3Dhttps%253A%252F%252Fexample.org%252Fpage'
    const expected = 'https://example.org/page'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should scan a long run of path params in linear time', () => {
    const value = `https://example.com/${';a'.repeat(100_000)}`

    expect(purifyUrl(value)).toBe(value)
  })
})

describe('host-scoped click attribution', () => {
  it('should drop the query of a Douyin share link', () => {
    const value =
      'https://www.iesdouyin.com/share/video/7129381734923177246/?region=CN&mid=7129381800000000000&u_code=abc&did=1'
    const expected = 'https://www.iesdouyin.com/share/video/7129381734923177246/'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should drop the query of a Douyin video page', () => {
    const value = 'https://www.douyin.com/video/7129381734923177246?previous_page=app_code_link'
    const expected = 'https://www.douyin.com/video/7129381734923177246'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should keep modal_id on a Douyin page', () => {
    const value =
      'https://www.douyin.com/discover?modal_id=7129381734923177246&previous_page=app_code_link'
    const expected = 'https://www.douyin.com/discover?modal_id=7129381734923177246'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should keep vid on a Douyin user page', () => {
    const value =
      'https://www.douyin.com/user/MS4wLjABAAAAmYWDaUwRro4ONVYTyTUfq6Ur8imDsE47pVwyqw5Lqzk?relation=0&vid=7129381734923177246'
    const expected =
      'https://www.douyin.com/user/MS4wLjABAAAAmYWDaUwRro4ONVYTyTUfq6Ur8imDsE47pVwyqw5Lqzk?vid=7129381734923177246'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should drop a name that only starts with vid on Douyin', () => {
    const value = 'https://www.douyin.com/video/7129381734923177246?vidx=1'
    const expected = 'https://www.douyin.com/video/7129381734923177246'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should keep the query on a host ending in douyin.com', () => {
    const value = 'https://www.notdouyin.com/video/7129381734923177246?previous_page=app_code_link'

    expect(purifyUrl(value)).toBe(value)
  })

  it('should drop the query of an SMZDM post', () => {
    const value = 'https://post.smzdm.com/p/ar6kpg7g/?send_by=3716913905&from=other'
    const expected = 'https://post.smzdm.com/p/ar6kpg7g/'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should drop the query of an SMZDM post on a host with a trailing dot', () => {
    const value = 'https://post.smzdm.com./p/ar6kpg7g/?send_by=3716913905&from=other'
    const expected = 'https://post.smzdm.com./p/ar6kpg7g/'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should drop the query of an SMZDM page on www.smzdm.com', () => {
    const value = 'https://www.smzdm.com/p/12345678/?send_by=3716913905&from=other'
    const expected = 'https://www.smzdm.com/p/12345678/'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should keep the query of an SMZDM search', () => {
    const value =
      'http://search.smzdm.com/?c=home&order=time&s=%E4%BA%AC%E4%B8%9C%E5%9B%BE%E4%B9%A6&v=b'

    expect(purifyUrl(value)).toBe(value)
  })

  it('should keep only the product params on a JD product page', () => {
    const value = 'https://item.jd.com/100004898715.html?cu=true&skuIds=100004898715&pps=jdq.share'
    const expected = 'https://item.jd.com/100004898715.html?skuIds=100004898715'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should keep only the product params on a JD mobile product page', () => {
    const value = 'https://item.m.jd.com/product/100004898715.html?gx=abc&ad_od=share&wareId=7'
    const expected = 'https://item.m.jd.com/product/100004898715.html?wareId=7'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should keep every JD product param', () => {
    const value =
      'https://item.jd.com/100004898715.html?id=1&shopId=2&skuIds=3&suitId=4&wareId=5&cu=true'
    const expected =
      'https://item.jd.com/100004898715.html?id=1&shopId=2&skuIds=3&suitId=4&wareId=5'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should drop a name that only starts with a JD product param', () => {
    const value = 'https://item.jd.com/100004898715.html?idx=1&skuIds=3'
    const expected = 'https://item.jd.com/100004898715.html?skuIds=3'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should keep the query of a JD affiliate click link', () => {
    const value = 'https://union-click.jd.com/jdc?e=abc&p=JF8BAN8JK1olXwUFU1pfC0sQ'

    expect(purifyUrl(value)).toBe(value)
  })

  it('should drop the query of a Kuaishou share link', () => {
    const value =
      'https://www.kuaishou.com/short-video/3xg6fmtj9qjhm2q?fid=0&cc=share_copylink&shareMethod=TOKEN&kpn=KUAISHOU'
    const expected = 'https://www.kuaishou.com/short-video/3xg6fmtj9qjhm2q'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should drop the query of a Kuaishou link on m.gifshow.com', () => {
    const value = 'https://m.gifshow.com/fw/photo/5230364029584519186?cc=share_copylink&fid=0'
    const expected = 'https://m.gifshow.com/fw/photo/5230364029584519186'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should drop the query of a Kuaishou link on a subdomain of m.chenzhongtech.com', () => {
    const value =
      'https://v.m.chenzhongtech.com/fw/photo/5230364029584519186?cc=share_copylink&fid=0'
    const expected = 'https://v.m.chenzhongtech.com/fw/photo/5230364029584519186'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should keep the query on a host ending in m.gifshow.com', () => {
    const value = 'https://wm.gifshow.com/fw/photo/5230364029584519186?cc=share_copylink&fid=0'

    expect(purifyUrl(value)).toBe(value)
  })

  it('should keep the query on a host ending in kuaishou.com', () => {
    const value = 'https://www.notkuaishou.com/short-video/3xg6fmtj9qjhm2q?fid=0&cc=share_copylink'

    expect(purifyUrl(value)).toBe(value)
  })

  it('should keep the query on a host starting with kuaishou.com', () => {
    const value = 'https://kuaishou.com.example/short-video/3xg6fmtj9qjhm2q?fid=0&cc=share_copylink'

    expect(purifyUrl(value)).toBe(value)
  })

  it('should keep only xsec_token on a Xiaohongshu note', () => {
    const value =
      'https://www.xiaohongshu.com/discovery/item/68ac166a000000001d012571?source=webshare&xhsshare=pc_web&xsec_token=CBxtz16cD7hBeyge2T9Q3r5OWhHWYeqpxRhRb2uIoNKxk=&xsec_source=pc_share'
    const expected =
      'https://www.xiaohongshu.com/discovery/item/68ac166a000000001d012571?xsec_token=CBxtz16cD7hBeyge2T9Q3r5OWhHWYeqpxRhRb2uIoNKxk='

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should keep only the search term on a Xiaohongshu search page', () => {
    const value =
      'https://www.xiaohongshu.com/search_result?keyword=%E6%8A%BD%E8%B1%A1%E6%96%87%E6%A1%88&source=web_explore_feed'
    const expected =
      'https://www.xiaohongshu.com/search_result?keyword=%E6%8A%BD%E8%B1%A1%E6%96%87%E6%A1%88'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should keep the query on a host starting with xiaohongshu.com', () => {
    const value =
      'https://xiaohongshu.com.example.com/discovery/item/68ac166a000000001d012571?source=webshare&xhsshare=pc_web'

    expect(purifyUrl(value)).toBe(value)
  })

  it('should drop a name that only starts with xsec_token on Xiaohongshu', () => {
    const value =
      'https://www.xiaohongshu.com/discovery/item/68ac166a000000001d012571?xsec_token=CBxtz16cD7hBeyge2T9Q3r5OWhHWYeqpxRhRb2uIoNKxk=&xsec_tokens=1'
    const expected =
      'https://www.xiaohongshu.com/discovery/item/68ac166a000000001d012571?xsec_token=CBxtz16cD7hBeyge2T9Q3r5OWhHWYeqpxRhRb2uIoNKxk='

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should keep the query on a host ending in xiaohongshu.com', () => {
    const value =
      'https://www.notxiaohongshu.com/discovery/item/68ac166a000000001d012571?source=webshare&xhsshare=pc_web'

    expect(purifyUrl(value)).toBe(value)
  })

  it('should keep only the id on a NetEase Cloud Music playlist', () => {
    const value = 'https://y.music.163.com/m/playlist?id=2809513713&userid=1&creatorId=2'
    const expected = 'https://y.music.163.com/m/playlist?id=2809513713'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should drop a name that only starts with id on NetEase Cloud Music', () => {
    const value = 'https://y.music.163.com/m/playlist?id=2809513713&ids=1'
    const expected = 'https://y.music.163.com/m/playlist?id=2809513713'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should keep the query on another NetEase host', () => {
    const value = 'https://music.163.com/playlist?id=2809513713&creatorId=2'

    expect(purifyUrl(value)).toBe(value)
  })
})

describe('purifyUrl with a custom resolveUrlFn', () => {
  // An image proxy whose `src` names a file on its own site.
  const imageProxyUnwrapper = createUnwrapper({
    hosts: 'images.example.com',
    unwrap: (url) => {
      return getQueryParam(url, 'src')
    },
  })
  const cdnResolveUrlFn: ResolveUrlFn = (url, baseUrl) => {
    return resolveUrl(url, baseUrl)?.replace('://images.example.com/', '://cdn.example.com/')
  }

  it('should resolve a path target with a custom resolveUrlFn', () => {
    const value = 'https://images.example.com/?src=/media/photo.png'
    const expected = 'https://cdn.example.com/media/photo.png'

    const purified = purifyUrl(value, {
      unwrappers: [imageProxyUnwrapper],
      resolveUrlFn: cdnResolveUrlFn,
    })

    expect(purified).toBe(expected)
  })
})

describe('tracking paths', () => {
  const keptAmazonLinks = [
    'https://www.amazon.co.jp/exec/obidos/ASIN/B0EXAMPLE1/ref=nosim/shop-22', // Tag after the ref
    'https://www.amazon.com/exec/obidos/ASIN/B0EXAMPLE1/ref=nosim/shopexample', // Tag with no number
    'https://www.amazon.com/exec/obidos/ASIN/B0EXAMPLE1/ref=nosim/shop-20/188-0656598-0612201',
    'https://www.amazon.com/exec/obidos/ASIN/B0EXAMPLE1/ref=shop-20', // Tag as the ref
    'https://www.amazon.co.jp/exec/obidos/ASIN/B0EXAMPLE1/ref=ase_shop-22/503-5509953-3335906',
    'https://www.amazon.com/exec/obidos/ASIN/B0EXAMPLE1/ref=ase_shopexample', // Tag with no number
    'https://www.amazon.com/exec/obidos/ASIN/B0EXAMPLE1/ref=shopexample', // Tag with no number
    'https://www.amazon.com/exec/obidos/ASIN/B0EXAMPLE1/ref=shop20', // Tag with its hyphen lost
    'https://www.amazon.com/exec/obidos/ASIN/B0EXAMPLE1/ref=shop_example-20',
    'https://www.amazon.com/dp/B0EXAMPLE1/ref=sr_1_1&tag=shop-20', // Query glued on with `&`
    'https://www.amazon.com/dp/B0EXAMPLE1/ref=sr_1_1/ref=sr_1_1',
    'https://www.amazon.com/dp/B0EXAMPLE1/ref=sr_1_1/188-0656598-0612201/ref=nosim',
    'https://www.amazon.com/dp/B0EXAMPLE1/ref=sr_1_1/188-0656598-0612201//ref=nosim',
    'https://www.amazon.com/dp/B0EXAMPLE1/ref=sr_1_1/reviews',
    'https://www.amazon.com/dp/B0EXAMPLE1/ref=sr_1_1/188-0656598-061',
    'https://www.amazon.com/dp/B0EXAMPLE1/xref=sr_1_1',
  ]

  const amazonNames = ['nosim', 'dp-kindle-redirect', 'mes-dp', 'olp-opf-redir', 'sr', 'sr11']

  const keptHostLinks = [
    'https://assoc-redirect.amazon.com/g/r/http://amzn.to/2AH6I8A/ref=as_at?linkCode=w61',
    'https://www.amazon.example.com/dp/B0EXAMPLE1/ref=sr_1_9',
    'https://exampleamazon.com/dp/B0EXAMPLE1/ref=sr_1_9',
    'https://example.com/dp/B0EXAMPLE1/ref=sr_1_9',
  ]

  it('should cut the ref segment that ends an Amazon path', () => {
    const value = 'https://www.amazon.com/Example-Book/dp/B0EXAMPLE1/ref=sr_1_9?th=1'
    const expected = 'https://www.amazon.com/Example-Book/dp/B0EXAMPLE1?th=1'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should cut the ref segment and the session id after it', () => {
    const value =
      'https://www.amazon.com/gp/voting/cast/B0EXAMPLE1/ref=cm_cr_x/188-0656598-0612201?ie=UTF8'
    const expected = 'https://www.amazon.com/gp/voting/cast/B0EXAMPLE1?ie=UTF8'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should cut the ref segment with a trailing slash', () => {
    const value = 'https://www.amazon.com/dp/B0EXAMPLE1/ref=asc_df_B0EXAMPLE1/?tag=shop-20'
    const expected = 'https://www.amazon.com/dp/B0EXAMPLE1?tag=shop-20'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should keep the publisher tag before the ref segment', () => {
    const value = 'https://www.amazon.co.jp/exec/obidos/ASIN/B0EXAMPLE1/shop-22/ref=nosim'
    const expected = 'https://www.amazon.co.jp/exec/obidos/ASIN/B0EXAMPLE1/shop-22'

    expect(purifyUrl(value)).toBe(expected)
  })

  it.each(amazonNames)('should cut the Amazon ref name %s, which holds no underscore', (name) => {
    const value = `https://www.amazon.com/dp/B0EXAMPLE1/ref=${name}`
    const expected = 'https://www.amazon.com/dp/B0EXAMPLE1'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should cut a share ref holding a dot', () => {
    const value = 'https://www.amazon.es/dp/B0EXAMPLE1/ref=cm_sw_r_cp_apa_i_s.QeDb828Y6J2'
    const expected = 'https://www.amazon.es/dp/B0EXAMPLE1'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should cut a ref segment holding two digits before more of the name', () => {
    const value = 'https://www.amazon.com/dp/B0EXAMPLE1/ref=pd-10_img'
    const expected = 'https://www.amazon.com/dp/B0EXAMPLE1'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should cut a ref segment that is the whole path', () => {
    const value = 'https://smile.amazon.co.uk/ref=smi_se_saas'
    const expected = 'https://smile.amazon.co.uk/'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should keep the spelling of the rest of the link', () => {
    const value =
      'https://us.amazon.com/-/de/Caf%c3%a9-(Buch)/dp/B0EXAMPLE1/ref=sr_1_3?k=a%20b+c&flag&x=%fc#Top'
    const expected =
      'https://us.amazon.com/-/de/Caf%c3%a9-(Buch)/dp/B0EXAMPLE1?k=a%20b+c&flag&x=%fc#Top'

    expect(purifyUrl(value)).toBe(expected)
  })

  it.each(keptAmazonLinks)('should keep the path of %s', (value) => {
    expect(purifyUrl(value)).toBe(value)
  })

  it.each(keptHostLinks)('should keep the path of a link off the Amazon stores: %s', (value) => {
    expect(purifyUrl(value)).toBe(value)
  })

  it('should cut the ref segment of an unwrapped target', () => {
    const value =
      'https://www.google.com/url?q=https%3A%2F%2Fwww.amazon.de%2Fdp%2FB0EXAMPLE1%2Fref%3Dsr_1_9'
    const expected = 'https://www.amazon.de/dp/B0EXAMPLE1'

    expect(purifyUrl(value)).toBe(expected)
  })

  it('should unwrap an Amazon redirect with a ref segment', () => {
    const value =
      'https://www.amazon.com/gp/slredirect/picassoRedirect.html/ref=pa_sp_atf_aps_sr_pg1_1?url=https%3A%2F%2Fexample.com%2Fpage'
    const expected = 'https://example.com/page'

    expect(purifyUrl(value, { unwrappers: affiliateUnwrappers })).toBe(expected)
  })

  it('should unwrap an Amazon redirect whose ref segment an earlier run cut', () => {
    const value =
      'https://www.amazon.com/gp/slredirect/picassoRedirect.html/ref=pa_sp_atf_aps_sr_pg1_1?url=https%3A%2F%2Fexample.com%2Fpage'
    const expected = 'https://example.com/page'
    const cleaned = purifyUrl(value)

    expect(purifyUrl(cleaned, { unwrappers: affiliateUnwrappers })).toBe(expected)
  })

  it('should keep the path with no tracking paths', () => {
    const value = 'https://www.amazon.com/dp/B0EXAMPLE1/ref=sr_1_9'

    expect(purifyUrl(value, { trackingPaths: [] })).toBe(value)
  })

  it('should keep the path of a signed url whole', () => {
    const value = 'https://www.amazon.com/dp/B0EXAMPLE1/ref=sr_1_9?signature=abc'

    expect(purifyUrl(value)).toBe(value)
  })

  it('should cut what a custom rule matches on its host and the www. form', () => {
    const value = 'https://www.example.com/pin/42/sent/?id=7'
    const expected = 'https://www.example.com/pin/42/?id=7'
    const trackingPaths: Array<TrackingPath> = [{ hosts: ['example.com'], path: sentPathRegex }]

    expect(purifyUrl(value, { trackingPaths })).toBe(expected)
  })

  it('should cut what a custom rule matches on a host its regex takes', () => {
    const value = 'https://de.example.com/pin/42/sent/'
    const expected = 'https://de.example.com/pin/42/'
    const trackingPaths: Array<TrackingPath> = [{ hosts: exampleHostRegex, path: sentPathRegex }]

    expect(purifyUrl(value, { trackingPaths })).toBe(expected)
  })

  it('should cut what a custom rule matches on a host beside its brands', () => {
    const value = 'https://pin.test/pin/42/sent/'
    const expected = 'https://pin.test/pin/42/'
    const trackingPaths: Array<TrackingPath> = [
      { brands: 'example', hosts: ['pin.test'], path: sentPathRegex },
    ]

    expect(purifyUrl(value, { trackingPaths })).toBe(expected)
  })

  it('should scan a long run of ref segments in linear time', () => {
    const value = `https://www.amazon.com/${'ref=a/'.repeat(120_000)}x`

    expect(purifyUrl(value)).toBe(value)
  })

  it('should scan a long run of underscores in linear time', () => {
    const value = `https://www.amazon.com/ref=${'_'.repeat(300_000)}!`

    expect(purifyUrl(value)).toBe(value)
  })

  it('should scan a long run of slashes in linear time', () => {
    const value = `https://www.amazon.com/dp${'/'.repeat(300_000)}x`

    expect(purifyUrl(value)).toBe(value)
  })
})
