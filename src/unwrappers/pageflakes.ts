import { createQueryUnwrapper } from '../utils/factories.js'

// Pageflakes subscribe button (www.pageflakes.com/subscribe.aspx?url=<feed>), a dead service.
export const unwrapPageflakes = createQueryUnwrapper({
  hosts: 'pageflakes.com',
  path: '/subscribe.aspx',
  params: ['url'],
  ignoreLinkFragment: true,
})
