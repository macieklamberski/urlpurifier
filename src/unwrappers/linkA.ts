import { createQueryUnwrapper } from '../utils/factories.js'

// Link-A affiliate click (link-a.net/gate.php?...&mallurl1=<target>, and
// cl.link-ag.net/click_product_link/<id>/<id>?redirect_url=<target>), and the banner image that
// counts a view (imps.link-ag.net/imp_product_link/<id>/<id>?banner_url=<image>).
// Opt-in: unwrapping drops the publisher's commission, and the count of who saw the banner.
export const unwrapLinkA = createQueryUnwrapper({
  shapes: [
    {
      hosts: 'cl.link-ag.net',
      path: /^\/click_product_link\/[0-9a-f]+\/[0-9a-f]+\/?$/i,
      params: 'redirect_url',
    },
    {
      hosts: 'imps.link-ag.net',
      path: /^\/imp_product_link\/[0-9a-f]+\/[0-9a-f]+\/?$/i,
      params: 'banner_url',
    },
    { hosts: 'link-a.net', path: '/gate.php', params: 'mallurl1' },
  ],
})
