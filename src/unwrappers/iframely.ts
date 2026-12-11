import { createQueryUnwrapper } from '../utils/factories.js'

// Iframely embed frame around the provider's player (cdn.iframe.ly/api/iframe?url=<page>, also on
// iframely.net and if-cdn.com).
// The short-id frame, cdn.iframe.ly/<id>, holds no target and stays wrapped.
// Opt-in: unwrapping swaps the site's frame for the provider's page.
export const unwrapIframely = createQueryUnwrapper({
  hosts: ['cdn.iframe.ly', 'if-cdn.com', 'iframely.net'],
  path: '/api/iframe',
  params: ['url'],
})
