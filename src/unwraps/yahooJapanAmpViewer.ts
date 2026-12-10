import { createUnwrapper } from '../utils.js'
import { readAmpViewerTarget } from './googleAmpViewer.js'

// Yahoo! JAPAN AMP viewer (search.yahoo.co.jp/amp/s/<host>/<path> for https, or
// /amp/<host>/<path> for http).
export const unwrapYahooJapanAmpViewer = createUnwrapper({
  hosts: 'search.yahoo.co.jp',
  ignoreLinkFragment: true,
  unwrap: readAmpViewerTarget,
})
