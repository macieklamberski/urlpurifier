import { createQueryUnwrapper } from '../utils/factories.js'

// Google gadget image proxy, as Blogger serves it, on three host shapes:
// - images-blogger-opensocial.googleusercontent.com/gadgets/proxy?url=<source>
// - images0-focus-opensocial.googleusercontent.com/gadgets/proxy?url=<source>
// - <any>.gmodules.com/gadgets/proxy?container=<name>&url=<source>
// Opt-in: unwrapping swaps the resized or optimized copy for the original image.
export const unwrapBloggerImageProxy = createQueryUnwrapper({
  domains: ['gmodules.com', 'googleusercontent.com'],
  // Every gmodules.com host proxies, but on googleusercontent.com only the two gadget hosts do.
  match:
    /(?:^|\.)gmodules\.com$|^images-blogger-opensocial\.googleusercontent\.com$|^(?:images)?\d-focus-opensocial\.googleusercontent\.com$/,
  path: '/gadgets/proxy',
  params: ['url'],
  index: -1,
  plus: 'keep',
  ignoreLinkFragment: true,
})
