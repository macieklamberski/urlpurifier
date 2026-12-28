import { createQueryUnwrapper } from '../utils/factories.js'

// Netvibes subscribe button (www.netvibes.com/subscribe.php?url=<feed>, also on eco.netvibes.com).
// Opt-in: unwrapping returns the feed, not the reader's or app's page that adds or plays it.
export const unwrapNetvibes = createQueryUnwrapper({
  hosts: ['netvibes.com', 'eco.netvibes.com'],
  path: '/subscribe.php',
  params: ['url'],
  ignoreLinkFragment: true,
})
