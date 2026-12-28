import { startsWithAnyOf } from 'trousse'
import { encodedSchemePattern } from '../constants.js'
import { createUnwrapper } from '../utils/factories.js'
import { isHttpTarget, readPathTarget } from '../utils/targets.js'
import { thumborOptionsRegex, thumborSignatureRegex, thumborSourceRegex } from './thumbor.js'

const sourcePrefixRegex = new RegExp(
  `^/(?:new-)?resizer/(?:v2/+(?=${encodedSchemePattern})|(?:v2/+)?${thumborSignatureRegex.source}/${thumborOptionsRegex.source}(?=${thumborSourceRegex.source}))`,
  'i',
)
// Tribune Publishing's older image host, which answers 502.
const closedSource = 'www.trbimg.com/'

// Arc XP image resizer on the domain of each publisher
// (<host>/resizer/v2/<source>?auth=<signature>&width=<width>), and its older form built on Thumbor
// (<host>/resizer/<signature>/<options>/<source>), where the source drops its scheme.
// A picture named by its Arc id alone, as in `/resizer/v2/<id>.jpg`, holds no source.
// Opt-in: unwrapping swaps the resized or optimized copy for the original image.
export const unwrapArcXp = createUnwrapper({
  anyHost: true,
  ignoreLinkFragment: true,
  unwrap: (url, options) => {
    // The query holds the resizer's own signature and options.
    const source = readPathTarget(url, sourcePrefixRegex, { ...options, suffix: '' })

    if (!source || startsWithAnyOf(source, closedSource) || !isHttpTarget(source, options)) {
      return
    }

    return source
  },
})
