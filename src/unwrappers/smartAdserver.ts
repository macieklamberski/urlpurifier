import { createQueryUnwrapper } from '../utils/factories.js'

// Smart AdServer, now Equativ, ad click
// (<host>.smartadserver.com/click?imgid=<id>&insid=<id>&go=<target>).
// Opt-in: unwrapping removes the click attribution.
export const unwrapSmartAdserver = createQueryUnwrapper({
  subdomains: 'smartadserver.com',
  path: '/click',
  params: ['go'],
})
