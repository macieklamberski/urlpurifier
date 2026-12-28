import { createQueryUnwrapper } from '../utils/factories.js'

// Vercel image resizer on any site (<site>/_vercel/image?url=<source>). A source that is a
// path on the site stays as it is.
// Opt-in: unwrapping swaps the resized or optimized copy for the original image.
export const unwrapVercelImage = createQueryUnwrapper({
  anyHost: true,
  lastSegment: 'image',
  path: '/_vercel/image',
  params: 'url',
  ignoreLinkFragment: true,
})
