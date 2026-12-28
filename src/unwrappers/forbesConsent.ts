import { createQueryUnwrapper } from '../utils/factories.js'

// Forbes's consent page (forbes.com/consent/?toURL=<target> and /consent/ketch/?toURL=).
export const unwrapForbesConsent = createQueryUnwrapper({
  hosts: 'forbes.com',
  path: /^\/consent(?:\/ketch)?\/?$/i,
  params: 'toURL',
})
