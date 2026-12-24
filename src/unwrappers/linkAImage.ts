import { createQueryUnwrapper } from '../utils/factories.js'

// Link-A banner image (imps.link-ag.net/imp_product_link/<id>/<id>?banner_url=<image>), which
// redirects to the image.
// Opt-in: unwrapping drops the count of who saw the banner.
export const unwrapLinkAImage = createQueryUnwrapper({
  hosts: 'imps.link-ag.net',
  path: /^\/imp_product_link\/[0-9a-f]+\/[0-9a-f]+\/?$/i,
  params: 'banner_url',
  ignoreLinkFragment: true,
})
