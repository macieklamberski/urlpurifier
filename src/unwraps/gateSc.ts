import { createQueryUnwrapper } from '../utils.js'

// gate.sc link rewriter in podcast show notes (gate.sc/?url=<target>&token=<id>), operator unknown.
// The host answers 403 to every client, so the link no longer forwards.
export const unwrapGateSc = createQueryUnwrapper({
  hosts: ['gate.sc', 'www.gate.sc'],
  path: '/',
  params: ['url'],
})
