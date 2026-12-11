import { createQueryUnwrapper } from '../utils/factories.js'

// Calendly outbound link (calendly.com/url?q=<target>).
export const unwrapCalendly = createQueryUnwrapper({
  hosts: 'calendly.com',
  path: '/url',
  params: ['q'],
})
