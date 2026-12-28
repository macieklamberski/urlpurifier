import { createQueryUnwrapper } from '../utils/factories.js'

// Kaskus leaving page (www.kaskus.co.id/redirect?url=<target>), also on its marketplace and mobile
// hosts.
export const unwrapKaskus = createQueryUnwrapper({
  hosts: [
    'kaskus.co.id',
    'fjb.kaskus.co.id',
    'fjb.m.kaskus.co.id',
    'fsm.kaskus.co.id',
    'm.kaskus.co.id',
  ],
  path: '/redirect',
  params: 'url',
})
