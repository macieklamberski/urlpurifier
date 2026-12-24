import { createQueryUnwrapper } from '../utils/factories.js'

// YouTube external redirect (www.youtube.com/redirect?q=<target>), and the same form on /url,
// which answers 404.
export const unwrapYoutube = createQueryUnwrapper({
  hosts: 'youtube.com',
  path: ['/redirect', '/url'],
  params: ['q'],
})
