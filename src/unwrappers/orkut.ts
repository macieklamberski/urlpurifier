import { createQueryUnwrapper } from '../utils/factories.js'

// Orkut leaving-site interstitial (www.orkut.com.br/Interstitial?u=<target>&t=<token>, also on
// orkut.com and orkut.co.in).
// Orkut closed in 2014.
export const unwrapOrkut = createQueryUnwrapper({
  hosts: ['orkut.co.in', 'orkut.com', 'orkut.com.br'],
  path: '/Interstitial',
  params: ['u'],
})
