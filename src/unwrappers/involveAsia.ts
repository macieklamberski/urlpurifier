import { createQueryUnwrapper } from '../utils/factories.js'

// Involve Asia affiliate deep link (go.isclix.com/deep_link/<id>[/<id>]?url=<target>, and
// invol.co/aff_m?offer_id=<id>&aff_id=<id>&url=<target>).
// Opt-in: unwrapping drops the publisher's commission.
export const unwrapInvolveAsia = createQueryUnwrapper({
  shapes: [
    { hosts: 'go.isclix.com', path: /^\/deep_link\/\d+(?:\/\d+)?$/i, params: 'url' },
    { hosts: 'invol.co', path: '/aff_m', params: 'url' },
  ],
})
