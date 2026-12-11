import { createQueryUnwrapper } from '../utils/factories.js'

// A8.net affiliate redirect (px.a8.net, rpx.a8.net, www.a8.net and px.moba8.net,
// /svt/ejp?a8ejpredirect=<target>) and deep link (ow.a8.net/s<id>/redirect_v2.php?url=<target>).
// Opt-in: unwrapping drops the publisher's commission.
export const unwrapA8Net = createQueryUnwrapper({
  shapes: [
    { hosts: 'ow.a8.net', path: /^\/s\d+\/redirect_v2\.php$/i, params: 'url' },
    {
      hosts: ['px.a8.net', 'rpx.a8.net', 'a8.net', 'px.moba8.net'],
      path: '/svt/ejp',
      params: 'a8ejpredirect',
    },
  ],
})
