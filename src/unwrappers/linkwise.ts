import { createQueryUnwrapper } from '../utils/factories.js'

const pathRegex = /^\/z\/\d+-\d+\/CD\d+\/$/i

// Linkwise affiliate click (go.linkwi.se/z/<program>-<id>/CD<publisher id>/?lnkurl=<target>, also
// on gr.linkwi.se).
// Opt-in: unwrapping drops the publisher's commission.
export const unwrapLinkwise = createQueryUnwrapper({
  hosts: ['go.linkwi.se', 'gr.linkwi.se'],
  path: pathRegex,
  params: ['lnkurl'],
})
