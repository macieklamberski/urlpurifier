import { createQueryUnwrapper } from '../utils/factories.js'

// Turkuvaz Media image resizer, one host per site, such as Sabah's
// (iasbh.tmgrup.com.tr/<hash>/<six numbers for size and crop>?u=<source>).
// Opt-in: unwrapping swaps the resized or optimized copy for the original image.
export const unwrapTmgrupImage = createQueryUnwrapper({
  subdomains: 'tmgrup.com.tr',
  path: /^\/[\da-f]{6}(?:\/\d+){6}\/?$/i,
  params: 'u',
  ignoreLinkFragment: true,
})
