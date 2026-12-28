import { createQueryUnwrapper } from '../utils/factories.js'

// Slack image proxy for link previews (slack-imgs.com/?url=<source>).
// Opt-in: unwrapping swaps the resized or optimized copy for the original image.
export const unwrapSlackImage = createQueryUnwrapper({
  hosts: 'slack-imgs.com',
  path: '/',
  params: 'url',
  ignoreLinkFragment: true,
})
