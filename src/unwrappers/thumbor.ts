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

// Thumbor image server (<host>/thumbor/<signature>/<options>/<source>). Forbes leaves the signature
// out, Flixster leaves `thumbor/` out and adds `v2/`, Skoob opens on `local/images//`, and Vox
// Media drops the scheme of the source.
// See: https://thumbor.readthedocs.io/en/latest/usage.html.
// A picture with a filter that draws on it, such as `watermark`, stays wrapped.
// Opt-in: unwrapping swaps the resized or optimized copy for the original image.
export const unwrapThumbor = createPathUnwrapper({
  domains: ['cache.skoob.com.br', 'flixster.com', 'forbes.com', 'theatlantic.com', 'vox-cdn.com'],
  ignoreLinkFragment: true,
  prefix: sourcePrefixRegex,
})
