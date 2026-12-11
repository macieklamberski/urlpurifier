import { createQueryUnwrapper } from '../utils/factories.js'

// Yelp outbound link redirect (www.yelp.com/biz_redir?url=<target>, also /redir).
export const unwrapYelp = createQueryUnwrapper({
  hosts: 'yelp.com',
  path: ['/biz_redir', '/redir'],
  params: ['url'],
})
