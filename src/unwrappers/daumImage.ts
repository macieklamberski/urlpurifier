import { createQueryUnwrapper } from '../utils/factories.js'

const hostRegex = /^(?:i|img|search|shop)\d\.daumcdn\.net$/

// Daum and Tistory image resizer
// ({i,img,search,shop}<n>.daumcdn.net/thumb/<options>/?fname=<source>).
// Opt-in: unwrapping swaps the resized or optimized copy for the original image.
export const unwrapDaumImage = createQueryUnwrapper({
  subdomains: 'daumcdn.net',
  match: hostRegex,
  path: /^\/thumb\/[^/]+\/?$/i,
  params: 'fname',
  ignoreLinkFragment: true,
})
