import { createQueryUnwrapper } from '../utils/factories.js'

// Google's proxy that rebuilt a page for old phones (www.google.com/gwt/n?u=<target>, also /gwt/x
// and on gxc.google.com). Its links answer 404.
export const unwrapGoogleTranscoder = createQueryUnwrapper({
  hosts: ['www.google.com', 'gxc.google.com'],
  path: /^\/gwt\/[nx]$/i,
  params: 'u',
})
