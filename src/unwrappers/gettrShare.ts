import { createQueryUnwrapper } from '../utils/factories.js'

const pathRegex = /^\/share\/?$/i

// GETTR share form (gettr.com/share?url=<page>, also /share/).
// Opt-in: unwrapping returns the shared page, not the composer that posts it.
export const unwrapGettrShare = createQueryUnwrapper({
  hosts: 'gettr.com',
  path: pathRegex,
  // The `text=` beside it is the post's message, even when it holds only a url.
  params: ['url'],
  ignoreLinkFragment: true,
})
