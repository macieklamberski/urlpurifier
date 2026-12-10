import { readAmpViewerTarget } from '../pathTarget.js'
import { createUnwrapper } from '../utils.js'
import { googleTldPattern } from './google.js'

const googleAmpHostRegex = new RegExp(String.raw`^(?:www\.)?google\.${googleTldPattern}$`)

// Google AMP viewer (www.google.<TLD>/amp/s/<host>/<path> for https, or
// /amp/<host>/<path> for http). Distinct from the cdn.ampproject.org cache.
export const unwrapGoogleAmpViewer = createUnwrapper({
  brands: 'google',
  match: googleAmpHostRegex,
  ignoreLinkFragment: true,
  unwrap: readAmpViewerTarget,
})
