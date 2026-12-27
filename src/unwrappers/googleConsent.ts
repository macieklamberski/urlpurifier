import { createQueryUnwrapper } from '../utils/factories.js'

// Google and YouTube consent page, whose `/m`, `/ml` and `/dl` links a site owner copies from the
// address bar (consent.youtube.com/m?continue=<target>, consent.google.<TLD>/ml?continue=<target>).
// Opt-in: unwrapping skips the page where a visitor sets their consent.
export const unwrapGoogleConsent = createQueryUnwrapper({
  brands: ['google', 'youtube'],
  match: /^consent\.(?:google|youtube)\./,
  path: /^\/(?:m|ml|dl)\/?$/i,
  params: ['continue'],
})
