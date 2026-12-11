import { isAnyOf } from 'trousse'
import { createUnwrapper } from '../utils/factories.js'
import { readPathTarget, readQueryTarget } from '../utils/targets.js'

// The free domains a site may also live on, beside the brand's own domains.
const domains = ['3dn.ru', 'at.ua', 'clan.su', 'do.am', 'moy.su', 'my1.ru', 'narod.ru', 'usite.pro']

const gluedHostRegex = /^\/(?=\/(?:[a-z0-9-]+\.)+[a-z]{2,}\/)/i

// uCoz site in two shapes:
// - Outbound link redirect (<site>/go?<target>), the target written unencoded as the whole query.
// - A protocol-relative src glued onto its own host as text (<site>//<host>/<path>), which uCoz
//   answers with a 404.
export const unwrapUcoz = createUnwrapper({
  brands: 'ucoz',
  domains,
  unwrap: (url) => {
    if (isAnyOf(url.pathname, '/go')) {
      return readQueryTarget(url)
    }

    return readPathTarget(url, gluedHostRegex)
  },
})
