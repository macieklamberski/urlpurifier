import { createQueryUnwrapper } from '../utils/factories.js'

// The Washington Post's consent page (washingtonpost.com/gdpr-consent/?next_url=<target>).
export const unwrapWashingtonPostConsent = createQueryUnwrapper({
  hosts: 'washingtonpost.com',
  path: /^\/gdpr-consent\/?$/i,
  params: 'next_url',
})
