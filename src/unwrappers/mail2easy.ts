import { createQueryUnwrapper } from '../utils/factories.js'

// Mail2Easy email click tracker on a sender's own host
// (d-click.<sender domain>/u/<account>/<list>/<message>/<link>_0/<hash>/?url=<target>).
// Opt-in: unwrapping removes the sender's click count.
export const unwrapMail2easy = createQueryUnwrapper({
  anyHost: true,
  match: /^d-click\./i,
  path: /^\/u\/\d+\/\d+\/\d+\/\d+(?:_\d+)?\/(?:[0-9a-f]+\/)?$/i,
  params: 'url',
  requireHttp: true,
})
