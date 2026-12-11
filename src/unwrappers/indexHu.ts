import { isAnyOf } from 'trousse'
import { createQueryUnwrapper, createUnwrapper } from '../utils/factories.js'
import { readParamTarget } from '../utils/targets.js'

const sectionParamRegex = /^index_[a-z]+_cikklink$/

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

    for (const key of url.searchParams.keys()) {
      if (!sectionParamRegex.test(key)) {
        continue
      }

      const target = readParamTarget(url, key, options)

      if (target) {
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
