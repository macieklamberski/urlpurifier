import { createUnwrapper } from '../utils/factories.js'
import { readParamTarget, readQueryTarget } from '../utils/targets.js'

const urlParamRegex = /^\?url=/i

// Pages that render an HTML file of a GitHub repository, in two shapes:
// - htmlpreview.github.io/?<target>, whose whole query is the target, written unencoded.
// - html-preview.github.io/?url=<target>.
// Opt-in: unwrapping returns the file's source on GitHub, not the rendered page.
export const unwrapHtmlPreview = createUnwrapper({
  hosts: ['html-preview.github.io', 'htmlpreview.github.io'],
  unwrap: (url, options) => {
    if (url.pathname !== '/') {
      return
    }

    if (urlParamRegex.test(url.search)) {
      return readParamTarget(url, 'url', options)
    }

    return readQueryTarget(url)
  },
})
