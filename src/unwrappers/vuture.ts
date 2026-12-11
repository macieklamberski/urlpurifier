import { createQueryUnwrapper } from '../utils/factories.js'

const handlerPaths = ['/email_handler.aspx', '/api/email/handler']

// Vuture email click tracker on any host
// (<sender host>/email_handler.aspx?sid=<id>&redirect=<target>, also /api/email/handler).
// Opt-in: unwrapping removes the sender's click count. Law firms run it on their own hosts.
export const unwrapVuture = createQueryUnwrapper({
  anyHost: true,
  lastSegment: ['email_handler.aspx', 'handler'],
  path: handlerPaths,
  params: 'redirect',
  requireHttp: true,
})
