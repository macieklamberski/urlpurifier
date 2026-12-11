import { createQueryUnwrapper } from '../utils/factories.js'

// Vade Secure link rewriting (antiphishing.vadesecure.com/v4?u=<target>) and its Microsoft 365
// and Google Workspace proxy (m365.eu.vadesecure.com/safeproxy/v4?u=<target>, also /v3, on
// m365.us and gws.eu). The `f`, `i`, `k`, `r` and `s` params authenticate the wrapper.
// Opt-in: unwrapping skips the gateway's click-time check of the target.
export const unwrapVadeSecure = createQueryUnwrapper({
  shapes: [
    {
      hosts: ['m365.eu.vadesecure.com', 'm365.us.vadesecure.com', 'gws.eu.vadesecure.com'],
      path: /^\/safeproxy\/v[34]$/i,
      params: 'u',
    },
    { hosts: 'antiphishing.vadesecure.com', path: '/v4', params: 'u' },
  ],
})
