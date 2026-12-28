import { getQueryParam, isAnyOf } from 'trousse'
import { createUnwrapper } from '../utils/factories.js'
import { readParamTarget } from '../utils/targets.js'

// MySpace share form (www.myspace.com/index.cfm?fuseaction=postto&u=<page>), never the `t=` title.
// Its links open the MySpace home page.
export const unwrapMyspaceShare = createUnwrapper({
  hosts: 'www.myspace.com',
  ignoreLinkFragment: true,
  unwrap: (url, options) => {
    if (!isAnyOf(url.pathname, '/index.cfm')) {
      return
    }

    // Every page of the old site runs on this path, and `fuseaction` names the page.
    if (!isAnyOf(getQueryParam(url, 'fuseaction'), 'postto')) {
      return
    }

    return readParamTarget(url, 'u', options)
  },
})
