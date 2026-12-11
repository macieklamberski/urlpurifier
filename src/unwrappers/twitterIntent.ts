import { createQueryUnwrapper } from '../utils/factories.js'

const pathRegex = /^\/(?:intent\/(?:tweet|post)|share)\/?$/i

// Twitter / X share intent (twitter.com/intent/tweet?url=<target>, also /intent/post and /share, on
// twitter.com and x.com).
// Opt-in: unwrapping returns the shared page, not the form that shares it.
export const unwrapTwitterIntent = createQueryUnwrapper({
  hosts: ['twitter.com', 'mobile.twitter.com', 'x.com'],
  path: pathRegex,
  // The `text=` beside it is the post's message, even when it holds only a url.
  params: ['url'],
  ignoreLinkFragment: true,
})
