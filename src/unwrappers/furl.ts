import { createQueryUnwrapper } from '../utils/factories.js'

// Furl bookmark form (www.furl.net/storeIt.jsp?u=<page>), never the `t=` title. The domain no
// longer resolves.
export const unwrapFurl = createQueryUnwrapper({
  hosts: 'www.furl.net',
  path: '/storeIt.jsp',
  params: 'u',
  ignoreLinkFragment: true,
})
