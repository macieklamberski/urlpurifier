import { encodedSchemePattern } from '../constants.js'
import { createPathUnwrapper } from '../utils/factories.js'

// The signature, the options and the opening of the source in a Thumbor image path, as regex
// sources. A filter that draws on the picture, such as `watermark`, is no option.
// See: https://thumbor.readthedocs.io/en/latest/usage.html.
export const thumborSignaturePattern = String.raw`[\w-]{27}(?:=|%3d)`

const sizePattern = String.raw`(?:-?\d*|orig)x(?:-?\d*|orig)(?:(?::|%3a)\d+x\d+)?`
const filtersPattern = String.raw`filters(?::|%3a)(?![^/]*(?:watermark|text|frame)(?:\(|%28))[^/]*`

export const thumborOptionsPattern = `(?:(?:trim[^/]*|(?:adaptive-)?(?:full-)?fit-in|${sizePattern}|top|middle|bottom|left|center|right|smart|${filtersPattern})/)*`
export const thumborSourcePattern = String.raw`(?:${encodedSchemePattern}|(?:[a-z\d-]+\.)+[a-z]{2,}/)`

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
