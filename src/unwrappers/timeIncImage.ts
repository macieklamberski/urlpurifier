import { createQueryUnwrapper } from '../utils/factories.js'

// Time Inc. image resizer, run by Meredith since it bought Time Inc.
// (imagesvc.{meredithcorp.io,timeincapp.com}/v3/<brand>/image?url=<source>).
// Opt-in: unwrapping swaps the resized or optimized copy for the original image.
export const unwrapTimeIncImage = createQueryUnwrapper({
  hosts: ['imagesvc.meredithcorp.io', 'imagesvc.timeincapp.com'],
  path: /^\/v3\/[^/]+\/image\/?$/i,
  params: 'url',
  ignoreLinkFragment: true,
})
