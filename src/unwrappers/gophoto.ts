import { createQueryUnwrapper } from '../utils/factories.js'

// Gophoto image viewer (www.gophoto.it/view.php?i=<source>), which has shut down.
export const unwrapGophoto = createQueryUnwrapper({
  hosts: 'gophoto.it',
  path: '/view.php',
  params: 'i',
  ignoreLinkFragment: true,
})
