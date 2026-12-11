import { createQueryUnwrapper } from '../utils/factories.js'

// VigLink affiliate redirect (redirect.viglink.com/?u=<target> or ?out=<target>) and click api
// (api.viglink.com/api/click?out=<target>, also on apicdn.viglink.com and, through the LinkWithin
// widget, on lwlink3.linkwithin.com).
// The click query also carries `loc`, the page the link sat on, which is never the target.
// Opt-in: unwrapping drops the publisher's commission.
export const unwrapViglink = createQueryUnwrapper({
  shapes: [
    // An exact host: i.viglink.com serves the same root path as an impression beacon.
    { hosts: 'redirect.viglink.com', path: '/', params: ['u', 'out'] },
    {
      hosts: ['api.viglink.com', 'apicdn.viglink.com', 'lwlink3.linkwithin.com'],
      path: '/api/click',
      params: 'out',
    },
  ],
})
