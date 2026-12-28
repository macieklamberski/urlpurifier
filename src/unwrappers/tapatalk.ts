import { createQueryUnwrapper } from '../utils/factories.js'

// Tapatalk forum topic share redirect (r.tapatalk.com/shareLink?url=<target> and
// r.tapatalk.com/shareLink/topic?url=<target>).
export const unwrapTapatalk = createQueryUnwrapper({
  hosts: 'r.tapatalk.com',
  path: ['/shareLink', '/shareLink/topic'],
  params: 'url',
})
