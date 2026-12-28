import {
  thumborOptionsPattern,
  thumborSignaturePattern,
  thumborSourcePattern,
} from '../constants.js'
import { createPathUnwrapper } from '../utils/factories.js'

const keyPattern = `(?:${thumborSignaturePattern}|unsafe)/`
const sourcePrefixRegex = new RegExp(
  `^/(?:local/images/+)?(?:thumbor/(?:${keyPattern})?|${keyPattern})${thumborOptionsPattern}(?:v2/)?(?=${thumborSourcePattern})`,
  'i',
)

// Thumbor image server (<host>/thumbor/<signature>/<options>/<source>). Forbes has no signature,
// Flixster and Skoob no `thumbor/`, and Vox Media drops the scheme of the source.
// Opt-in: unwrapping swaps the resized or optimized copy for the original image.
export const unwrapThumbor = createPathUnwrapper({
  domains: ['cache.skoob.com.br', 'flixster.com', 'forbes.com', 'theatlantic.com', 'vox-cdn.com'],
  ignoreLinkFragment: true,
  prefix: sourcePrefixRegex,
})
