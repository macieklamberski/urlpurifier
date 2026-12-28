import { createQueryUnwrapper } from '../utils/factories.js'

// Washington Post image resizer ({www,img}.washingtonpost.com/wp-apps/imrs.php?src=<source>).
// Opt-in: unwrapping swaps the resized or optimized copy for the original image.
export const unwrapWashingtonPostImage = createQueryUnwrapper({
  hosts: ['washingtonpost.com', 'img.washingtonpost.com'],
  path: '/wp-apps/imrs.php',
  params: 'src',
  ignoreLinkFragment: true,
})
