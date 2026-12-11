import { createQueryUnwrapper } from '../utils/factories.js'

// Authors and publications get their own `<name>.medium.com`, so the hosts match exactly.
const hosts = ['medium.com', 'gen.medium.com']

// Medium outbound redirect (/r/?url=<target>, also /r) and the sign-in hop to a custom-domain
// publication (/m/global-identity?redirectUrl=<target>, also -2), on medium.com and
// gen.medium.com only.
export const unwrapMedium = createQueryUnwrapper({
  shapes: [
    { hosts, path: /^\/r\/?$/i, params: 'url' },
    { hosts, path: /^\/m\/global-identity(?:-2)?$/i, params: 'redirectUrl' },
  ],
})
