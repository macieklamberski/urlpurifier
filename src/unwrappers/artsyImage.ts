import { createQueryUnwrapper } from '../utils/factories.js'

// Artsy image resizer (d7hftxdivxxvm.cloudfront.net/?resize_to=<mode>&src=<source>).
// Opt-in: unwrapping swaps the resized or optimized copy for the original image.
export const unwrapArtsyImage = createQueryUnwrapper({
  hosts: 'd7hftxdivxxvm.cloudfront.net',
  path: '/',
  params: 'src',
  ignoreLinkFragment: true,
})
