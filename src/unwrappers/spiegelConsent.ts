import { createQueryUnwrapper } from '../utils/factories.js'

// Der Spiegel's consent page (spiegel.de/consent-a-?targetUrl=<target>).
export const unwrapSpiegelConsent = createQueryUnwrapper({
  hosts: 'spiegel.de',
  path: '/consent-a-',
  params: 'targetUrl',
})
