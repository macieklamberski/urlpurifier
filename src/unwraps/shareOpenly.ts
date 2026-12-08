import { createUnwrapper, readParamTarget } from '../utils.js'

const pathRegex = /^\/share(?:\/(?:index\.php)?)?$/i

// ShareOpenly share form (shareopenly.org/share/?url=<page>, also /share and /share/index.php).
// Opt-in: unwrapping returns the shared page, not the form that picks a network to share it to.
export const unwrapShareOpenly = createUnwrapper({
  hosts: 'shareopenly.org',
  ignoreLinkFragment: true,
  unwrap: (url) => {
    if (!pathRegex.test(url.pathname)) {
      return
    }

    // The `text=` beside it is the post's message, even when it holds only a url.
    return readParamTarget(url, 'url')
  },
})
