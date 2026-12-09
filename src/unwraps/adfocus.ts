import { createQueryUnwrapper } from '../utils.js'

// AdFoc.us ad interstitial (adfoc.us/serve/sitelinks/?id=<user id>&url=<target>), which shows an
// ad page that links on to the target.
// Opt-in: unwrapping drops the publisher's commission. The commission is the link owner's ad
// earnings.
export const unwrapAdfocus = createQueryUnwrapper({
  hosts: 'adfoc.us',
  path: '/serve/sitelinks/',
  params: ['url'],
})
