import { encodedSchemePattern } from '../constants.js'
import { createPathUnwrapper } from '../utils/factories.js'

// The signature, the options and the opening of the source in a Thumbor image path. A filter that
// draws on the picture, such as `watermark`, is no option.
// See: https://thumbor.readthedocs.io/en/latest/usage.html.
export const thumborSignatureRegex = /[\w-]{27}(?:=|%3d)/
const sizeRegex = /(?:-?\d*|orig)x(?:-?\d*|orig)(?:(?::|%3a)\d+x\d+)?/
const filtersRegex = /filters(?::|%3a)(?![^/]*(?:watermark|text|frame)(?:\(|%28))[^/]*/
export const thumborOptionsRegex = new RegExp(
  `(?:(?:trim[^/]*|(?:adaptive-)?(?:full-)?fit-in|${sizeRegex.source}|top|middle|bottom|left|center|right|smart|${filtersRegex.source})/)*`,
)
export const thumborSourceRegex = new RegExp(
  String.raw`(?:${encodedSchemePattern}|(?:[a-z\d-]+\.)+[a-z]{2,}/)`,
)
const keyRegex = new RegExp(`(?:${thumborSignatureRegex.source}|unsafe)/`)
const sourcePrefixRegex = new RegExp(
  `^/(?:local/images/+)?(?:thumbor/(?:${keyRegex.source})?|${keyRegex.source})${thumborOptionsRegex.source}(?:v2/)?(?=${thumborSourceRegex.source})`,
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
