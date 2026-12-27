import { isAnyOf } from 'trousse'
import { createUnwrapper } from '../utils/factories.js'
import { getParamValues } from '../utils/params.js'
import { restoreScheme } from '../utils/targets.js'

// The optional segment is the id of the copy, such as `D5otmZNe-wMJ`. The searched words follow the
// target after a space.
const cacheRegex = /^cache:(?:(?!https?:)[\w-]+:)?(?<target>\S+)/i

// Google's cached copy of a page (webcache.googleusercontent.com/search?q=cache:[<id>:]<target>
// [+<searched words>]), where Google leaves out the scheme of an http target. The copies are gone.
// Opt-in: unwrapping returns the live page, not the copy.
export const unwrapGoogleCache = createUnwrapper({
  hosts: 'webcache.googleusercontent.com',
  unwrap: (url, options) => {
    if (!isAnyOf(url.pathname, '/search')) {
      return
    }

    const [query] = getParamValues(url, 'q')
    const target = cacheRegex.exec(query ?? '')?.groups?.target

    if (!target) {
      return
    }

    return restoreScheme(target, 'http', options)
  },
})
