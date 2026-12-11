import { createQueryUnwrapper } from '../utils/factories.js'

// Buffer share form (bufferapp.com/add?url=<page>, also buffer.com/add, their www. hosts and
// publish.buffer.com/compose, where /add redirects).
// Opt-in: unwrapping returns the shared page, not the form that shares it.
export const unwrapBuffer = createQueryUnwrapper({
  ignoreLinkFragment: true,
  // The `text=` and `title=` beside it are the post's message, even when they hold only a url.
  shapes: [
    { hosts: ['bufferapp.com', 'buffer.com'], path: /^\/add\/?$/i, params: 'url' },
    { hosts: 'publish.buffer.com', path: '/compose', params: 'url' },
  ],
})
