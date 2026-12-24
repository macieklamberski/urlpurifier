import { createUnwrapper } from '../utils/factories.js'
import { readAmpViewerTarget } from '../utils/targets.js'

// Google AMP viewer (www.google.<TLD>/amp/s/<host>/<path> for https, or
// /amp/<host>/<path> for http). Distinct from the cdn.ampproject.org cache.
export const unwrapGoogleAmpViewer = createUnwrapper({
  brands: 'google',
  match: /^(?:www\.)?google\./,
  ignoreLinkFragment: true, // The viewer's own params, such as `amp_tf`
  unwrap: readAmpViewerTarget,
})
