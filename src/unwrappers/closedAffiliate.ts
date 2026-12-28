import { createQueryUnwrapper } from '../utils/factories.js'

// Affiliate redirects two publishers ran on hosts of their own, both without an address today:
// VigLink's click api on click.xda-developers.com (/api/click?out=<target>) and Skimlinks on
// go.theguardian.com (/?url=<target>). The `loc`, `ref` and `sref` beside the target name the page
// the link sat on.
export const unwrapClosedAffiliate = createQueryUnwrapper({
  shapes: [
    { hosts: 'click.xda-developers.com', path: '/api/click', params: 'out' },
    { hosts: 'go.theguardian.com', path: '/', params: 'url' },
  ],
})
