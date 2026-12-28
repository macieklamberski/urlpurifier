import { createQueryUnwrapper } from '../utils/factories.js'

// Qwant image search thumbnail (s<n>.qwant.com/thumbr/<size>/<hash>/<file>?u=<source>).
// Opt-in: unwrapping swaps the resized or optimized copy for the original image.
export const unwrapQwantImage = createQueryUnwrapper({
  subdomains: 'qwant.com',
  path: /^\/thumbr\/.+$/i,
  params: 'u',
  ignoreLinkFragment: true,
})
