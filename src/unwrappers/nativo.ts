import { createQueryUnwrapper } from '../utils/factories.js'

// Nativo native ad click ({jadserve,exchange}.postrelease.com/trk?ntv_a=<ad>&ntv_r=<target>).
// Opt-in: unwrapping removes the click attribution.
export const unwrapNativo = createQueryUnwrapper({
  hosts: ['exchange.postrelease.com', 'jadserve.postrelease.com'],
  path: '/trk',
  params: 'ntv_r',
})
