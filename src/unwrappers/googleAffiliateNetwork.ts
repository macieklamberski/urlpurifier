import { createQueryUnwrapper } from '../utils/factories.js'

// Google Affiliate Network click (gan.doubleclick.net/gan_click?adurl=<target>).
// The network closed in 2013, and its links answer 404.
export const unwrapGoogleAffiliateNetwork = createQueryUnwrapper({
  hosts: 'gan.doubleclick.net',
  path: '/gan_click',
  params: 'adurl',
})
