import { createQueryUnwrapper } from '../utils/factories.js'

const pathRegex = /^\/(?:bookmark|slashdot-it)\.pl$/i

// Slashdot share links (slashdot.org/bookmark.pl?url=<target>, and the badge at
// /slashdot-it.pl?url=, on slashdot.org and www.slashdot.org).
// Opt-in: unwrapping returns the shared page, not the form that shares it.
export const unwrapSlashdotBookmark = createQueryUnwrapper({
  hosts: 'slashdot.org',
  path: pathRegex,
  // The `title=` beside it is free text, even when it holds only a url.
  params: ['url'],
  ignoreLinkFragment: true,
})
