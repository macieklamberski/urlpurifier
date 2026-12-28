import { createQueryUnwrapper } from '../utils/factories.js'

// Ping.fm post form (ping.fm/ref/?link=<page>), never the `title=` or `body=` text. The service is
// closed, and its links answer 410.
export const unwrapPingFm = createQueryUnwrapper({
  hosts: 'ping.fm',
  path: /^\/ref\/?$/i,
  params: 'link',
  ignoreLinkFragment: true,
})
