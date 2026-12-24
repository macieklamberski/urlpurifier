import { createUnwrapper } from '../utils/factories.js'
import { readAmpViewerTarget } from '../utils/targets.js'

// Yahoo! JAPAN AMP viewer (search.yahoo.co.jp/amp/s/<host>/<path> for https, or
// /amp/<host>/<path> for http).
export const unwrapYahooJapanAmpViewer = createUnwrapper({
  hosts: 'search.yahoo.co.jp',
  ignoreLinkFragment: true, // The viewer's own params, such as `amp_tf`
  unwrap: readAmpViewerTarget,
})
