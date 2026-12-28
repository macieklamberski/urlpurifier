import { createQueryUnwrapper } from '../utils/factories.js'

// Startpage image proxy (www.startpage.com/av/proxy-image?piurl=<source>&sp=<signature>), also
// /av/anon-image, and its older form (s<n>-<region>.startpage.com/cgi-bin/serveimage?url=<source>).
// Opt-in: unwrapping swaps the resized or optimized copy for the original image.
export const unwrapStartpageImage = createQueryUnwrapper({
  shapes: [
    {
      domains: 'startpage.com',
      path: ['/av/proxy-image', '/av/anon-image'],
      params: 'piurl',
    },
    { domains: 'startpage.com', path: '/cgi-bin/serveimage', params: 'url' },
  ],
  ignoreLinkFragment: true,
})
