import { readAmpViewerTarget } from '../pathTarget.js'
import { createUnwrapper, getBrandHostCheck } from '../utils.js'

// Google AMP viewer (www.google.<TLD>/amp/s/<host>/<path> for https, or
// /amp/<host>/<path> for http). Distinct from the cdn.ampproject.org cache.
export const unwrapGoogleAmpViewer = createUnwrapper({
  brands: 'google',
  match: getBrandHostCheck('google', /^(?:www\.)?$/),
  ignoreLinkFragment: true,
  unwrap: readAmpViewerTarget,
})
