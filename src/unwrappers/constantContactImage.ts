import { createQueryUnwrapper } from '../utils/factories.js'

// Constant Contact link preview image (web-extract.constantcontact.com/v1/thumbnail?url=<source>).
// Opt-in: unwrapping swaps the resized or optimized copy for the original image.
export const unwrapConstantContactImage = createQueryUnwrapper({
  hosts: 'web-extract.constantcontact.com',
  path: '/v1/thumbnail',
  params: 'url',
  ignoreLinkFragment: true,
})
