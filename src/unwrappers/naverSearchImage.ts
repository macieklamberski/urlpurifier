import { encodedSchemePattern } from '../constants.js'
import { createPathUnwrapper } from '../utils/factories.js'

const instantPrefixRegex = new RegExp(`^/imagesearch/instant/(?=${encodedSchemePattern})`, 'i')

// Naver image search copy (s.search.naver.com/imagesearch/instant/<source>).
// Opt-in: unwrapping swaps the resized or optimized copy for the original image.
export const unwrapNaverSearchImage = createPathUnwrapper({
  hosts: 's.search.naver.com',
  prefix: instantPrefixRegex,
  ignoreLinkFragment: true,
})
