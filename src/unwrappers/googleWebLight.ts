import { createQueryUnwrapper } from '../utils/factories.js'

const hosts = 'googleweblight.com'

// Google Web Light page proxy for slow connections (googleweblight.com/?lite_url=<target>, also
// /i?u=<target>).
// Opt-in: unwrapping returns the live page, not the copy.
export const unwrapGoogleWebLight = createQueryUnwrapper({
  shapes: [
    { hosts, path: '/', params: 'lite_url' },
    { hosts, path: '/i', params: 'u' },
  ],
})
