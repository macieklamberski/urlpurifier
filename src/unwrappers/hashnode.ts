import { createQueryUnwrapper } from '../utils/factories.js'

// Hashnode outbound redirect (hashnode.com/util/redirect?url=<target>).
export const unwrapHashnode = createQueryUnwrapper({
  hosts: 'hashnode.com',
  path: '/util/redirect',
  params: ['url'],
})
