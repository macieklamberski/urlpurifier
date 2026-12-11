import { createQueryUnwrapper, createUnwrapper } from '../utils/factories.js'
import { encodedSchemePattern } from '../utils/patterns.js'
import { readPathTarget } from '../utils/targets.js'

const hosts = 'dstats.net'

// The target keeps its scheme, as in /download/http://example.com/file.pdf.
const downloadPrefixRegex = new RegExp(`^/download/(?=${encodedSchemePattern})`, 'i')

const extractDownload = createQueryUnwrapper({
  hosts,
  path: '/download.php',
  params: ['file'],
})

const extractForward = createQueryUnwrapper({
  hosts,
  path: '/fwd.php',
  params: ['url'],
})

// DStats download and hit counter (dstats.net/download/<target>, /download.php?file=<target> and
// /fwd.php?url=<target>), the target unencoded.
// Opt-in: unwrapping removes the publisher's download counts.
export const unwrapDstats = createUnwrapper({
  hosts,
  unwrap: (url, options) => {
    return (
      readPathTarget(url, downloadPrefixRegex) ??
      extractDownload(url, options) ??
      extractForward(url, options)
    )
  },
})
