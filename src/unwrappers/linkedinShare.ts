import { isRegionHostOf } from 'trousse'
import { createQueryUnwrapper } from '../utils/factories.js'

// LinkedIn share (linkedin.com/shareArticle?url=<page>, /sharing/share-offsite?url=,
// /cws/share?url= and /share?url=, each also with a trailing slash, on www., bare and the
// country hosts such as uk.linkedin.com).
// Opt-in: unwrapping returns the shared page, not the form that shares it.
export const unwrapLinkedinShare = createQueryUnwrapper({
  domains: 'linkedin.com',
  match: [/^(?:www\.)?linkedin\.com$/, (host) => isRegionHostOf(`https://${host}`, 'linkedin.com')],
  path: /^\/(?:shareArticle|sharing\/share-offsite|cws\/share|share)\/?$/i,
  params: 'url',
  ignoreLinkFragment: true,
})
