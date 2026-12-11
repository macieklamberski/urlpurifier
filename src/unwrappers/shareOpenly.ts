import { createQueryUnwrapper } from '../utils/factories.js'

const pathRegex = /^\/share(?:\/(?:index\.php)?)?$/i

// ShareOpenly share form (shareopenly.org/share/?url=<page>, also /share and /share/index.php).
// Opt-in: unwrapping returns the shared page, not the form that picks a network to share it to.
export const unwrapShareOpenly = createQueryUnwrapper({
  hosts: 'shareopenly.org',
  path: pathRegex,
  // The `text=` beside it is the post's message, even when it holds only a url.
  params: ['url'],
  ignoreLinkFragment: true,
})
