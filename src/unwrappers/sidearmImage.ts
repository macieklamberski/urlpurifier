import { createQueryUnwrapper } from '../utils/factories.js'

// Image resizer of Sidearm Sports, which hosts college team sites
// (images.sidearmdev.com/{resize,fit,convert}?url=<source>).
// Opt-in: unwrapping swaps the resized or optimized copy for the original image.
export const unwrapSidearmImage = createQueryUnwrapper({
  hosts: 'images.sidearmdev.com',
  path: ['/resize', '/fit', '/convert'],
  params: 'url',
  ignoreLinkFragment: true,
})
