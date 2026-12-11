import { createQueryUnwrapper } from '../utils/factories.js'

// Insider commerce redirect (affiliate.insider.com/?h=<hash>&postID=<id>&u=<target>), and the older
// one on its own sites (www.businessinsider.com/reviews/out?type=<kind>&u=<target>, also
// www.insider.com).
// Opt-in: unwrapping drops the publisher's commission.
export const unwrapInsiderAffiliate = createQueryUnwrapper({
  shapes: [
    { hosts: 'affiliate.insider.com', path: '/', params: 'u' },
    { hosts: ['businessinsider.com', 'insider.com'], path: '/reviews/out', params: 'u' },
  ],
})
