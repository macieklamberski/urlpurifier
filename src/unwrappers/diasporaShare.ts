import { createQueryUnwrapper } from '../utils/factories.js'

const pathRegex = /^\/(?:index\/?|index\.html)?$/i

// diaspora* share form (share.diasporafoundation.org/?url=<page>, also /index, /index/ and
// /index.html).
// Opt-in: unwrapping returns the shared page, not the form that shares it.
export const unwrapDiasporaShare = createQueryUnwrapper({
  hosts: 'share.diasporafoundation.org',
  path: pathRegex,
  // The `title=` beside it is the post's text, even when it holds only a url.
  params: ['url'],
  ignoreLinkFragment: true,
})
