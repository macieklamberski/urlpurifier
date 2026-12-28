import { createQueryUnwrapper } from '../utils/factories.js'

// Netlify image resizer on any site (<site>/.netlify/images?url=<source>). A source that is a
// path on the site stays as it is.
// Opt-in: unwrapping swaps the resized or optimized copy for the original image.
export const unwrapNetlifyImage = createQueryUnwrapper({
  anyHost: true,
  lastSegment: 'images',
  path: '/.netlify/images',
  params: 'url',
  ignoreLinkFragment: true,
})
