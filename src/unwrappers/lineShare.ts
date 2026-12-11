import { createQueryUnwrapper } from '../utils/factories.js'

// LINE share (social-plugins.line.me/lineit/share?url=<target>, and the spellings that redirect to
// it: social-plugins.line.me/lineit/share/ui and /social-plugin/share, lineit.line.me/share and
// /share/ui, timeline.line.me/lineit/share and /social-plugin/share).
// Opt-in: unwrapping returns the shared page, not the form that shares it.
export const unwrapLineShare = createQueryUnwrapper({
  ignoreLinkFragment: true,
  // The `text=` beside it is the message, even when it holds only a url.
  shapes: [
    {
      hosts: 'social-plugins.line.me',
      path: /^\/(?:lineit\/share(?:\/ui)?|social-plugin\/share)$/i,
      params: 'url',
    },
    { hosts: 'lineit.line.me', path: /^\/share(?:\/ui)?$/i, params: 'url' },
    { hosts: 'timeline.line.me', path: /^\/(?:lineit|social-plugin)\/share$/i, params: 'url' },
  ],
})
