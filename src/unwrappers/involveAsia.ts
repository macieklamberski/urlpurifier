import { createQueryUnwrapper } from '../utils/factories.js'

// Involve Asia affiliate deep link (go.isclix.com/deep_link/<id>[/<id>]?url=<target>,
// invol.co/aff_m?offer_id=<id>&aff_id=<id>&url=<target>, and the short link
// invol.co/cl<code>?url=<target>, whose `url` names a page on the site of the advertiser its code
// stands for).
// Opt-in: unwrapping drops the publisher's commission.
export const unwrapInvolveAsia = createQueryUnwrapper({
  shapes: [
    { hosts: 'go.isclix.com', path: /^\/deep_link\/\d+(?:\/\d+)?$/i, params: 'url' },
    { hosts: 'invol.co', path: '/aff_m', params: 'url' },
    { hosts: 'invol.co', path: /^\/cl[a-z\d]+$/i, params: 'url' },
  ],
})
