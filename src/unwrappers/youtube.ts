import { createQueryUnwrapper } from '../utils/factories.js'

// YouTube external redirect (www.youtube.com/redirect?q=<target>).
export const unwrapYoutube = createQueryUnwrapper({
  hosts: 'youtube.com',
  path: '/redirect',
  params: ['q'],
})
