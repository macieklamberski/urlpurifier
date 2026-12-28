import { createQueryUnwrapper } from '../utils/factories.js'

// Google Meet outbound link (meet.google.com/linkredirect?authuser=<n>&dest=<target>), copied from
// a meeting's chat. It forwards through google.com/url.
export const unwrapGoogleMeet = createQueryUnwrapper({
  hosts: 'meet.google.com',
  path: '/linkredirect',
  params: 'dest',
})
