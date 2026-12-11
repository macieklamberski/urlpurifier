import { createQueryUnwrapper } from '../utils/factories.js'

// Orkut leaving-site interstitial (www.orkut.com.br/Interstitial?u=<target>&t=<token>, also on
// orkut.com and orkut.co.in).
// Opt-in: the shim's page needs a sign-in, which unwrapping skips. The service is closed.
export const unwrapOrkut = createQueryUnwrapper({
  hosts: ['orkut.co.in', 'orkut.com', 'orkut.com.br'],
  path: '/Interstitial',
  params: ['u'],
})
