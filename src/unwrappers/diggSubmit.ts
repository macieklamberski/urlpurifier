import { createQueryUnwrapper } from '../utils/factories.js'

const pathRegex = /^\/(?:submit|share|tools\/diggthis\/login)\/?$/i

// Digg submit and share links (digg.com/submit?phase=2&url=<target>, /share?url=,
// /tools/diggthis/login?url=, on digg.com and www.digg.com).
// Opt-in: unwrapping returns the shared page, not the form that shares it.
export const unwrapDiggSubmit = createQueryUnwrapper({
  hosts: 'digg.com',
  path: pathRegex,
  // The `title=`, `bodytext=` and `topic=` beside it are the story's text, never its target.
  params: ['url'],
  ignoreLinkFragment: true,
})
