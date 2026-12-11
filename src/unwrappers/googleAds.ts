import { createQueryUnwrapper } from '../utils.js'
import { googleHostCheck } from './google.js'

// Google Ads click redirect (google.<TLD>/aclk?adurl=<target>,
// {google.<TLD>,googleads.g.doubleclick.net}/pagead/iclk?adurl=<target>,
// pagead2.googlesyndication.com/pagead/iclk?adurl=<target>,
// syndicatedsearch.goog/aclk?adurl=<target>,
// www.googleadservices.com/pagead/aclk?adurl=<target>,
// {adclick,googleads}.g.doubleclick.net/aclk?adurl=<target>,
// {ad,adclick.g,googleads.g}.doubleclick.net/pcs/click?adurl=<target>).
// Opt-in: unwrapping removes the click attribution.
export const unwrapGoogleAds = createQueryUnwrapper({
  shapes: [
    {
      brands: 'google',
      match: googleHostCheck,
      path: ['/aclk', '/pagead/iclk'],
      params: 'adurl',
    },
    { hosts: 'syndicatedsearch.goog', path: '/aclk', params: 'adurl' },
    { hosts: 'googleadservices.com', path: '/pagead/aclk', params: 'adurl' },
    {
      hosts: ['adclick.g.doubleclick.net', 'googleads.g.doubleclick.net'],
      path: '/aclk',
      params: 'adurl',
    },
    {
      hosts: ['googleads.g.doubleclick.net', 'pagead2.googlesyndication.com'],
      path: '/pagead/iclk',
      params: 'adurl',
    },
    {
      hosts: ['ad.doubleclick.net', 'adclick.g.doubleclick.net', 'googleads.g.doubleclick.net'],
      path: '/pcs/click',
      params: 'adurl',
    },
  ],
})
