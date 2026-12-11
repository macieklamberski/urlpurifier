import { createQueryUnwrapper } from '../utils/factories.js'

const pathRegex = /^\/submit(?:\.php)?\/?$/i

// Menéame submit form (meneame.net/submit.php?url=<target>, also /submit, which /submit.php
// redirects to, each with or without a trailing slash, on meneame.net and www.meneame.net).
// Opt-in: unwrapping returns the shared page, not the form that shares it.
export const unwrapMeneameSubmit = createQueryUnwrapper({
  hosts: 'meneame.net',
  path: pathRegex,
  // The `title=` beside it is the story's free-text title.
  params: ['url'],
  ignoreLinkFragment: true,
})
