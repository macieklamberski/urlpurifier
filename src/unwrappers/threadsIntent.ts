import { createQueryUnwrapper } from '../utils/factories.js'

const pathRegex = /^\/intent\/post\/?$/i

// Threads share intent (threads.com/intent/post?url=<target>, also /intent/post/, on www. and bare
// threads.com and threads.net).
// Opt-in: unwrapping returns the shared page, not the form that shares it.
export const unwrapThreadsIntent = createQueryUnwrapper({
  hosts: ['threads.com', 'threads.net'],
  path: pathRegex,
  // The `text=` beside it is the post's message, even when it holds only a url.
  params: ['url'],
  ignoreLinkFragment: true,
})
