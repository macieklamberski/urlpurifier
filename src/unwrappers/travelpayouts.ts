import { createQueryUnwrapper } from '../utils/factories.js'

// Travelpayouts affiliate redirect (tp.media/r?u=<target>), the same redirect on its other click
// domains (emrldtp.com/re?u=<target>) and its older custom link
// (c<n>.travelpayouts.com/click?custom_url=<target>).
// Opt-in: unwrapping drops the publisher's commission.
export const unwrapTravelpayouts = createQueryUnwrapper({
  shapes: [
    { hosts: 'tp.media', path: '/r', params: 'u' },
    {
      hosts: [
        'emrld.cc',
        'emrld.ltd',
        'emrldco.com',
        'emrldtp.cc',
        'emrldtp.com',
        'mn-tz.com',
        'mn-tz.ltd',
        'tp-em.com',
        'tpembars.com',
      ],
      path: '/re',
      params: 'u',
    },
    {
      subdomains: 'travelpayouts.com',
      match: /^c\d+\.travelpayouts\.com$/,
      path: '/click',
      params: 'custom_url',
    },
  ],
})
