import { createQueryUnwrapper } from '../utils/factories.js'

const clickPathRegex = /^\/r\/e\/[A-Za-z0-9]+$/i

// Saleshandy email click tracker (go.shztrk.com/r/e/<id>?r=<target>), on every host of its three
// tracking domains.
// Opt-in: unwrapping removes the sender's click count.
export const unwrapSaleshandy = createQueryUnwrapper({
  subdomains: ['shatrk.com', 'shetrk.com', 'shztrk.com'],
  path: clickPathRegex,
  params: ['r'],
})
