import { createQueryUnwrapper } from '../utils/factories.js'

// Nativo native ad click ({jadserve,exchange}.postrelease.com/trk?ntv_a=<ad>&ntv_r=<target>). A
// link inside a sponsored article is in `prx_r`, and `ntv_r` beside it names the advertiser's site.
// Opt-in: unwrapping removes the click attribution.
export const unwrapNativo = createQueryUnwrapper({
  hosts: ['exchange.postrelease.com', 'jadserve.postrelease.com'],
  path: '/trk',
  params: ['prx_r', 'ntv_r'],
})
