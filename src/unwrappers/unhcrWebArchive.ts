import { createPathUnwrapper } from '../utils/factories.js'

// A 14-digit timestamp at the root, with `if_` for the frame replay. The archive answers a root
// `if_` link with a 404, but the link still holds the page the reader wants.
const prefixRegex = /^\/\d{14}(?:if_)?\//i

// UNHCR web archive snapshot, which holds the retired Refworld site
// (webarchive.archive.unhcr.org/<timestamp>[if_]/<target>).
// Opt-in: unwrapping returns the live page, not the copy.
export const unwrapUnhcrWebArchive = createPathUnwrapper({
  hosts: 'webarchive.archive.unhcr.org',
  prefix: prefixRegex,
  scheme: 'http',
})
