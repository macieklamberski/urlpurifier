import { createQueryUnwrapper } from '../utils/factories.js'

const pathRegex = /^\/share(?:\/url|\/link\/add)?\/?$/i

// Telegram share (t.me/share/url?url=<target>, also /share and /share/link/add, on t.me,
// telegram.me, telegram.dog and their www. hosts).
// Opt-in: unwrapping returns the shared page, not the form that shares it.
export const unwrapTelegramShare = createQueryUnwrapper({
  hosts: ['t.me', 'telegram.me', 'telegram.dog'],
  path: pathRegex,
  // The `text=` beside it is the message, even when it holds only a url.
  params: ['url'],
  ignoreLinkFragment: true,
})
