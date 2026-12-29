import { isHostOf, parseResolvedUrl, startsWithAnyOf, toRawUrl } from 'trousse'
import type { UrlUnwrapperOptions } from '../types.js'
import { createUnwrapper } from '../utils/factories.js'
import { readPathTarget, repairTarget } from '../utils/targets.js'

const hostRegex = /\.imgix\.net$|^img\.evbuc\.com$/
const sourcePrefixRegex = /^\/(?=https?(?:%(?:25)?3a|:)%(?:25)?2f)/i

// Nikkei's picture store, which answers 403 to everyone but imgix.
const closedSource = 'https://imgix-proxy.n8s.jp/'

// The parameters that draw text, a second image or a prompted object, and imgix's short names for
// them. Each also comes in Base64, as `txt64`, and per layer, as `txt[1]` or `txt64[1]`.
// See: https://docs.imgix.com/en-US/apis/rendering/text/text-string.
const drawingParams = [
  'txt',
  't',
  'mark',
  'm',
  'blend',
  'b',
  'append',
  'lp-replace',
  'license-plate-replace',
  'ai-image-edit',
  'bg-replace',
  'background-replace',
  'fill-gen-prompt',
  'fill-generative-prompt',
  'object-removal-prompt',
]
const drawingQueryRegex = new RegExp(
  String.raw`[?&;](?:${drawingParams.join('|')})(?:64)?(?:(?:\[|%5b)\d+(?:\]|%5d))?=[^&]`,
  'i',
)

const readSource = (url: URL, options: UrlUnwrapperOptions): string | undefined => {
  return readPathTarget(url, sourcePrefixRegex, options)
}

// Whether imgix draws on the picture at this level or at an imgix address nested in the path.
const hasDrawing = (url: URL, options: UrlUnwrapperOptions): boolean => {
  if (drawingQueryRegex.test(url.search)) {
    return true
  }

  const source = readSource(url, options)

  if (!source) {
    return false
  }

  const inner = parseResolvedUrl(repairTarget(toRawUrl(source), undefined, options))

  if (!inner || !isHostOf(inner, hostRegex)) {
    return false
  }

  return hasDrawing(inner, options)
}

// imgix web proxy (<source>.imgix.net/<encoded source>?<params>, and Eventbrite's img.evbuc.com).
// A picture imgix draws on stays wrapped, since its source lacks the text or image drawn.
// Opt-in: unwrapping swaps the resized or optimized copy for the original image.
export const unwrapImgix = createUnwrapper({
  subdomains: ['imgix.net', 'evbuc.com'],
  match: hostRegex,
  ignoreLinkFragment: true,
  unwrap: (url, options) => {
    if (hasDrawing(url, options)) {
      return
    }

    const source = readSource(url, options)

    if (startsWithAnyOf(source, closedSource)) {
      return
    }

    return source
  },
})
