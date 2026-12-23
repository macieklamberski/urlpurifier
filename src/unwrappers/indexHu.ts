import { isAnyOf } from 'trousse'
import { createQueryUnwrapper, createUnwrapper } from '../utils/factories.js'
import { decodeParamValue } from '../utils/params.js'
import { decodeEncodedScheme, isHttpTarget } from '../utils/targets.js'
import { getRawQueryPairs } from '../utils/tracking.js'

const sectionParamRegex = /^index_[a-z]+_cikklink=(?<value>.+)$/i

const counterHosts = ['dex.hu', 'index.hu', 'vakbarat.index.hu']

const extractCounter = createQueryUnwrapper({
  hosts: counterHosts,
  path: '/x.php',
  params: ['url'],
})

const extractSectionCounter = createUnwrapper({
  hosts: ['dex.hu', 'index.hu'],
  unwrap: (url, options) => {
    if (!isAnyOf(url.pathname, '/x')) {
      return
    }

    // Each param is read once, since looking every one up by its name rereads the whole query.
    for (const param of getRawQueryPairs(url)) {
      const value = sectionParamRegex.exec(param)?.groups?.value

      if (!value) {
        continue
      }

      const target = decodeEncodedScheme(decodeParamValue(value))

      if (isHttpTarget(url, target, options)) {
        return target
      }
    }
  },
})

// Index.hu and Dex.hu outbound link counter (index.hu/x.php?id=<id>&url=<target>), on dex.hu,
// index.hu and vakbarat.index.hu, and the section counter on dex.hu and index.hu that names the
// param after the section (index.hu/x?index_<section>_cikklink=<target>).
// Opt-in: unwrapping removes the site's count of which links get clicked.
export const unwrapIndexHu = createUnwrapper({
  hosts: counterHosts,
  unwrap: (url, options) => {
    return extractCounter(url, options) ?? extractSectionCounter(url, options)
  },
})
