import { createQueryUnwrapper } from '../utils/factories.js'

// Rakuten Japan affiliate banner image (hbb.afl.rakuten.co.jp/hgb/<ids>/?pc=<image>), which
// redirects to the image. Older links leave the ids out. `m` holds the image for phones.
// Opt-in: unwrapping drops the count of who saw the banner.
export const unwrapRakutenBanner = createQueryUnwrapper({
  hosts: 'hbb.afl.rakuten.co.jp',
  path: /^\/hgb\/[\da-z.]*\/?$/i,
  params: 'pc',
  ignoreLinkFragment: true,
})
