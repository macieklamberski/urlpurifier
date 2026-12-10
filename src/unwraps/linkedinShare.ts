import { isAnyOf, isRegion } from 'trousse'
import { createUnwrapper, normalizeHost, readParamTarget } from '../utils.js'

const pathRegex = /^\/(?:shareArticle|sharing\/share-offsite|cws\/share|share)\/?$/i
const hostSuffix = '.linkedin.com'

// The bare host, www. or a country code label such as uk.: LinkedIn answers on every country code
// and on no other two-letter label, such as go.
const isShareHost = (hostname: string): boolean => {
  const host = normalizeHost(hostname)

  if (host === 'linkedin.com') {
    return true
  }

  const label = host.slice(0, -hostSuffix.length)

  return host.endsWith(hostSuffix) && !label.includes('.') && (label === 'www' || isRegion(label))
}

// LinkedIn share (linkedin.com/shareArticle?url=<page>, /sharing/share-offsite?url=,
// /cws/share?url= and /share?url=, each also with a trailing slash, on www., bare and the
// country hosts such as uk.linkedin.com).
// Opt-in: unwrapping returns the shared page, not the form that shares it.
export const unwrapLinkedinShare = createUnwrapper({
  domains: 'linkedin.com',
  ignoreLinkFragment: true,
  unwrap: (url) => {
    if (!isShareHost(url.hostname) || !isAnyOf(url.pathname, pathRegex)) {
      return
    }

    // The `title=`, `summary=` and `source=` beside it are text fields, even when one holds a url.
    return readParamTarget(url, 'url')
  },
})
