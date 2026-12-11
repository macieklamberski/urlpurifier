import { createQueryUnwrapper } from '../utils/factories.js'

// ValueCommerce affiliate redirect (ck.jp.ap.valuecommerce.com/servlet/referral?vc_url=<target>,
// atq.ck.valuecommerce.com/servlet/atq/referral?vc_url=<target> and
// dalr.valuecommerce.com/dck/<id>?vcurl=<target>). `ckref` is the publisher's page that carried
// the link, not the target.
// Opt-in: unwrapping drops the publisher's commission.
export const unwrapValuecommerce = createQueryUnwrapper({
  shapes: [
    { hosts: 'dalr.valuecommerce.com', path: /^\/dck\/[0-9a-f]+$/i, params: 'vcurl' },
    { hosts: 'ck.jp.ap.valuecommerce.com', path: '/servlet/referral', params: 'vc_url' },
    { hosts: 'atq.ck.valuecommerce.com', path: '/servlet/atq/referral', params: 'vc_url' },
  ],
})
