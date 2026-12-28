import { getQueryParam } from 'trousse'
import { createUnwrapper } from '../utils/factories.js'
import { readParamTarget } from '../utils/targets.js'

const pathRegex = /^(?:\/[^/]+)*\/(?:index\.php)?$/i

// Invision Community embed frame, each community on its own host, around another provider's post or
// player (<host>/index.php?app=core&module=system&controller=embed&url=<page>, or <host>/forum/?).
// Opt-in: unwrapping swaps the site's frame for the provider's page.
export const unwrapInvisionEmbed = createUnwrapper({
  anyHost: true,
  lastSegment: ['', 'index.php', 'community', 'forum'],
  unwrap: (url, options) => {
    if (
      !pathRegex.test(url.pathname) ||
      getQueryParam(url, 'app') !== 'core' ||
      getQueryParam(url, 'module') !== 'system' ||
      getQueryParam(url, 'controller') !== 'embed'
    ) {
      return
    }

    return readParamTarget(url, 'url', options)
  },
})
