import { createQueryUnwrapper } from '../utils/factories.js'

// LADbible image resizer (images.ladbible.com/resize?url=<source>).
// Opt-in: unwrapping swaps the resized or optimized copy for the original image.
export const unwrapLadbibleImage = createQueryUnwrapper({
  hosts: 'images.ladbible.com',
  path: '/resize',
  params: 'url',
  ignoreLinkFragment: true,
})
