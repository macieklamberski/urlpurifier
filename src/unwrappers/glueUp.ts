import { createQueryUnwrapper } from '../utils/factories.js'

// Glue Up association CRM email click tracker
// (<organization>.glueup.com/track/rd?tracking_id=<id>&redirect_url=<target>&ts=<n>&ps=<signature>).
// Opt-in: unwrapping removes the sender's click count.
export const unwrapGlueUp = createQueryUnwrapper({
  subdomains: 'glueup.com',
  path: '/track/rd',
  params: ['redirect_url'],
})
