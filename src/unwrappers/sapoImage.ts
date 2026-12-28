import { createQueryUnwrapper } from '../utils/factories.js'

// SAPO thumbnail service (thumbs.web.sapo.io/?pic=<source>).
// Opt-in: unwrapping swaps the resized or optimized copy for the original image.
export const unwrapSapoImage = createQueryUnwrapper({
  hosts: 'thumbs.web.sapo.io',
  path: '/',
  params: 'pic',
  ignoreLinkFragment: true,
})
