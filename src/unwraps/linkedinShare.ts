import { createQueryUnwrapper } from '../utils.js'

const pathRegex = /^\/(?:shareArticle|sharing\/share-offsite|cws\/share|share)\/?$/i

// LinkedIn share (linkedin.com/shareArticle?url=<page>, /sharing/share-offsite?url=,
// /cws/share?url= and /share?url=, each also with a trailing slash, on www., bare and the
// two-letter country hosts such as uk.linkedin.com).
// Opt-in: unwrapping returns the shared page, not the form that shares it.
export const unwrapLinkedinShare = createQueryUnwrapper({
  domains: 'linkedin.com',
  match: /^(?:(?:www|[a-z]{2})\.)?linkedin\.com$/,
  path: pathRegex,
  // The `title=`, `summary=` and `source=` beside it are text fields, even when one holds a url.
  params: ['url'],
  ignoreLinkFragment: true,
})
