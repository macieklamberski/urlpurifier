import { createQueryUnwrapper } from '../utils/factories.js'

const submitPathRegex = /^\/submit(?:\/story)?\/?$/i

// Mixx submit form (www.mixx.com/submit?page_url=<page>, also /submit/story and on mini.mixx.com),
// never the `title=` or `description=` text. The service is closed, and the domain belongs to
// another site.
export const unwrapMixx = createQueryUnwrapper({
  hosts: ['www.mixx.com', 'mini.mixx.com'],
  path: submitPathRegex,
  params: 'page_url',
  ignoreLinkFragment: true,
})
