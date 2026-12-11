import { createPathUnwrapper } from '../utils/factories.js'
import { encodedSchemePattern } from '../utils/patterns.js'

// PBS resolves a target without a scheme as a path on www.pbs.org.
const redirPrefixRegex = new RegExp(
  String.raw`^/(?:[\w-]+/)+redir/(?=${encodedSchemePattern})`,
  'i',
)

// PBS download and click counter (www.pbs.org/<show path>/redir/<target>), such as
// /wgbh/nova/rss/podcast/redir/ on podcast enclosures. The target keeps its scheme.
// Opt-in: unwrapping removes the publisher's download counts.
export const unwrapPbs = createPathUnwrapper({
  hosts: 'pbs.org',
  prefix: redirPrefixRegex,
})
