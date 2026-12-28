import { decodePercent, getQueryParamValues, isAnyOf } from 'trousse'
import { createUnwrapper } from '../utils/factories.js'
import { restoreScheme } from '../utils/targets.js'

// The optional segment is the id of the copy, such as `D5otmZNe-wMJ`. The searched words follow the
// target after a raw `+`, while a space of the target itself is a `%20`.
const cacheRegex = /^cache:(?:[\w-]+:(?!\/))?(?<target>.+)/i

// Google's cached copy of a page (webcache.googleusercontent.com/search?q=cache:[<id>:]<target>
// [+<searched words>]), where Google leaves out the scheme of an http target. The copies are gone:
// the link answers with a results page for its own `cache:` text.
export const unwrapGoogleCache = createUnwrapper({
  hosts: 'webcache.googleusercontent.com',
  unwrap: (url, options) => {
    if (!isAnyOf(url.pathname, '/search')) {
      return
    }

    const [query] = getQueryParamValues(url, 'q', { decodeValues: false })
    const [cached] = query?.split('+', 1) ?? []
    const target = cacheRegex.exec(decodePercent(cached ?? ''))?.groups?.target

    if (!target) {
      return
    }

    return restoreScheme(target, 'http', options)
  },
})
