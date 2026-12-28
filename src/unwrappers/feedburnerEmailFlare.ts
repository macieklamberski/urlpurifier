import { createQueryUnwrapper } from '../utils/factories.js'

// FeedBurner email form under a post (www.feedburner.com/fb/a/emailFlare?uri=<post>), never the
// `itemTitle=` text. Its links answer 404.
export const unwrapFeedburnerEmailFlare = createQueryUnwrapper({
  hosts: 'www.feedburner.com',
  path: '/fb/a/emailFlare',
  params: 'uri',
  ignoreLinkFragment: true,
})
