import { createQueryUnwrapper } from '../utils/factories.js'

// AddThis share links (www.addthis.com/bookmark.php?url=<page>, api.addthis.com/oexchange/0.8/
// offer?url= and /forward/<service>/offer?url=).
// Opt-in: unwrapping returns the shared page, not the form that shares it.
export const unwrapAddThis = createQueryUnwrapper({
  ignoreLinkFragment: true,
  // The `title=` and `description=` beside it are free text, even when they hold only a url.
  shapes: [
    { hosts: 'addthis.com', path: '/bookmark.php', params: 'url' },
    {
      hosts: 'api.addthis.com',
      path: /^\/oexchange\/0\.8\/(?:forward\/[^/]+\/)?offer$/i,
      params: 'url',
    },
  ],
})
