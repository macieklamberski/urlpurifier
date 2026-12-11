import { createQueryUnwrapper } from '../utils/factories.js'

// Link-A affiliate click (link-a.net/gate.php?...&mallurl1=<target>, and
// cl.link-ag.net/click_product_link/<id>/<id>?redirect_url=<target>).
// Opt-in: unwrapping drops the publisher's commission.
export const unwrapLinkA = createQueryUnwrapper({
  shapes: [
    {
      hosts: 'cl.link-ag.net',
      path: /^\/click_product_link\/[0-9a-f]+\/[0-9a-f]+\/?$/i,
      params: 'redirect_url',
    },
    { hosts: 'link-a.net', path: '/gate.php', params: 'mallurl1' },
  ],
})
