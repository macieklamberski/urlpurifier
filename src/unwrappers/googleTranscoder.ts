import { createQueryUnwrapper } from '../utils/factories.js'

const proxyPathRegex = /^\/gwt\/(?:n|x(?:\/e)?)$/i

// Google's proxy that rebuilt a page for old phones (google.<TLD>/gwt/n?u=<target>, also /gwt/x,
// /gwt/x/e and on gxc.google.com). Its links answer 404.
export const unwrapGoogleTranscoder = createQueryUnwrapper({
  brands: 'google',
  path: proxyPathRegex,
  params: 'u',
})
