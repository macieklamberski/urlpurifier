import { createQueryUnwrapper } from '../utils/factories.js'

// Astro image resizer on any site (<site>/_image?href=<source>). A source that is a
// path on the site stays as it is.
// Opt-in: unwrapping swaps the resized or optimized copy for the original image.
export const unwrapAstroImage = createQueryUnwrapper({
  anyHost: true,
  lastSegment: '_image',
  path: '/_image',
  params: 'href',
  ignoreLinkFragment: true,
})
