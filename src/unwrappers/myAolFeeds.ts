import { createQueryUnwrapper } from '../utils/factories.js'

// My AOL feeds subscribe button (feeds.my.aol.com/add.jsp?url=<feed>).
// The service is closed, and its host has no address.
export const unwrapMyAolFeeds = createQueryUnwrapper({
  hosts: 'feeds.my.aol.com',
  path: '/add.jsp',
  params: ['url'],
  ignoreLinkFragment: true,
})
