import { createQueryUnwrapper } from '../utils/factories.js'

const pathRegex = /^\/(?:submit|share|tools\/diggthis\/login)\/?$/i

// Digg submit and share links (digg.com/submit?phase=2&url=<target>, /share?url=,
// /tools/diggthis/login?url=, and the older button's /tools/diggthis.php?u=, on digg.com and
// www.digg.com).
// Opt-in: unwrapping returns the shared page, not the form that shares it.
export const unwrapDiggSubmit = createQueryUnwrapper({
  // The `title=`, `bodytext=`, `topic=` and `t=` beside it are the story's text, never its target.
  shapes: [
    { hosts: 'digg.com', path: pathRegex, params: 'url' },
    { hosts: 'digg.com', path: '/tools/diggthis.php', params: 'u' },
  ],
  ignoreLinkFragment: true,
})
