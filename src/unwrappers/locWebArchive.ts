import { createPathUnwrapper } from '../utils/factories.js'

// The collection name, then a 14-digit timestamp, with `*` for the capture calendar.
const prefixRegex = /^\/(?:all|legacy|congressional-record)\/\d{14}\*?\//i

// Library of Congress Web Archives snapshot (webarchive.loc.gov/<collection>/<timestamp>[*]/
// <target>, in the all, legacy and congressional-record collections).
// Opt-in: unwrapping returns the live page, not the copy.
export const unwrapLocWebArchive = createPathUnwrapper({
  hosts: 'webarchive.loc.gov',
  prefix: prefixRegex,
  scheme: 'http',
})
