import { isAnyOf, parseUrl } from 'trousse'
import type { UrlUnwrapperOptions } from '../types.js'
import { createUnwrapper } from '../utils/factories.js'
import { readParamTarget } from '../utils/targets.js'

const servicePathRegex = /^\/add_to\/[^/]+$/i
const menuPaths = ['/share', '/share_save']

// The target of a share menu page, read from `?linkurl=` or, as the share button writes it, from
// `#url=`, which the page's script reads and the server never sees.
const getMenuTarget = (url: URL, options: UrlUnwrapperOptions): string | undefined => {
  const target = readParamTarget(url, 'linkurl', options)

  if (target) {
    return target
  }

  const fragment = parseUrl(`?${url.hash.slice(1)}`, url)

  return fragment && readParamTarget(fragment, 'url', options)
}

// AddToAny share links (addtoany.com/add_to/<service>?linkurl=<page>, /email?linkurl=, which
// redirects to /add_to/email, and the menu at /share or /share_save with ?linkurl= or #url=).
// Opt-in: unwrapping returns the shared page, not the form that shares it.
export const unwrapAddToAny = createUnwrapper({
  hosts: 'addtoany.com',
  ignoreLinkFragment: true,
  unwrap: (url, options) => {
    if (servicePathRegex.test(url.pathname) || isAnyOf(url.pathname, '/email')) {
      return readParamTarget(url, 'linkurl', options)
    }

    if (isAnyOf(url.pathname, menuPaths)) {
      return getMenuTarget(url, options)
    }
  },
})
