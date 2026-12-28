import { createQueryUnwrapper } from '../utils/factories.js'

// Daum and Tistory image resizer (<subdomain>.daumcdn.net/thumb/<options>/?fname=<source>).
// Opt-in: unwrapping swaps the resized or optimized copy for the original image.
export const unwrapDaumImage = createQueryUnwrapper({
  subdomains: 'daumcdn.net',
  path: /^\/thumb\/[^/]+\/?$/i,
  params: 'fname',
  ignoreLinkFragment: true,
})
