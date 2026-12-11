import { createQueryUnwrapper } from '../utils/factories.js'

// Jianshu external link redirect (links.jianshu.com/go?to=<target>), and the older one on the root
// path (link.jianshu.com/?t=<target>).
export const unwrapJianshuGo = createQueryUnwrapper({
  shapes: [
    { hosts: 'links.jianshu.com', path: '/go', params: 'to' },
    { hosts: 'link.jianshu.com', path: '/', params: 't' },
  ],
})
