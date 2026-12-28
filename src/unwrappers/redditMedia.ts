import { redditHosts } from '../constants.js'
import { createQueryUnwrapper } from '../utils/factories.js'

// Reddit image page (www.reddit.com/media?url=<source>).
// Opt-in: unwrapping swaps Reddit's page around the image for the image.
export const unwrapRedditMedia = createQueryUnwrapper({
  hosts: redditHosts,
  path: '/media',
  params: 'url',
  ignoreLinkFragment: true,
})
