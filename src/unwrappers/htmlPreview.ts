import { createUnwrapper } from '../utils/factories.js'
import { readQueryTarget } from '../utils/targets.js'

// GitHub HTML preview (htmlpreview.github.io/?<target>), which renders an HTML file of a
// repository. The target is the whole query string, written unencoded, so a raw one is taken
// verbatim.
// Opt-in: unwrapping returns the file's source on GitHub, not the rendered page.
export const unwrapHtmlPreview = createUnwrapper({
  hosts: 'htmlpreview.github.io',
  unwrap: (url) => {
    if (url.pathname !== '/') {
      return
    }

    return readQueryTarget(url)
  },
})
