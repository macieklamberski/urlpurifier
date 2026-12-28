import { createQueryUnwrapper } from '../utils/factories.js'

// YouTube external redirect (www.youtube.com/redirect?q=<target>, also on m.youtube.com), and the
// same form on /url, which answers 404.
export const unwrapYoutube = createQueryUnwrapper({
  hosts: ['youtube.com', 'm.youtube.com'],
  path: ['/redirect', '/url'],
  params: ['q'],
})
