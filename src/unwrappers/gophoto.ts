import { createQueryUnwrapper } from '../utils/factories.js'

// Gophoto image viewer (www.gophoto.it/view.php?i=<source>), which answers 403.
// Opt-in: unwrapping swaps the resized or optimized copy for the original image.
export const unwrapGophoto = createQueryUnwrapper({
  hosts: 'gophoto.it',
  path: '/view.php',
  params: 'i',
  ignoreLinkFragment: true,
})
