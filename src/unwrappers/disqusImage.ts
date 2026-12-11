import { createQueryUnwrapper } from '../utils/factories.js'

// Disqus comment image proxy (a.disquscdn.com/get?url=<source>&key=<signature>&w=&h=).
// Opt-in: unwrapping swaps the copy Disqus serves for the original image.
export const unwrapDisqusImage = createQueryUnwrapper({
  hosts: ['a.disquscdn.com', 'c.disquscdn.com'],
  path: '/get',
  params: ['url'],
  ignoreLinkFragment: true,
})
