import { createQueryUnwrapper } from '../utils/factories.js'

// Books.com.tw cover resizer (im<n>.book.com.tw/image/getImage?i=<source>), and its older form
// (/exep/lib/image.php?image=<source>).
// Opt-in: unwrapping swaps the resized or optimized copy for the original image.
export const unwrapBooksImage = createQueryUnwrapper({
  shapes: [
    { subdomains: 'book.com.tw', path: '/image/getImage', params: 'i' },
    { subdomains: 'book.com.tw', path: '/exep/lib/image.php', params: 'image' },
  ],
  ignoreLinkFragment: true,
})
