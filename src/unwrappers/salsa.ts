import { createQueryUnwrapper } from '../utils/factories.js'

const paths = ['/dia/track.jsp', '/salsa/track.jsp']

// Salsa Classic email click tracker on any host (salsa3.salsalabs.com/dia/track.jsp?key=<id>&
// url=<target>, also /salsa/track.jsp on senders' own domains).
// Opt-in: unwrapping removes the sender's click count.
export const unwrapSalsa = createQueryUnwrapper({
  anyHost: true,
  lastSegment: 'track.jsp',
  path: paths,
  params: 'url',
  requireHttp: true,
})
