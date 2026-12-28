import { createQueryUnwrapper } from '../utils/factories.js'

const hosts = 'googleweblight.com'

// Google Web Light page proxy for slow connections (googleweblight.com/?lite_url=<target>, also
// /i?u=<target>).
// The service is closed, and its links answer 404.
export const unwrapGoogleWebLight = createQueryUnwrapper({
  shapes: [
    { hosts, path: '/', params: 'lite_url' },
    { hosts, path: '/i', params: 'u' },
  ],
})
