import { createQueryUnwrapper } from '../utils/factories.js'

const dimsPathRegex = /^\/dims\d\/.*$/i

// Brightspot dims image resizer on any host: its own brightspotcdn.com subdomains and the
// publishers' domains (<host>/dims4/<options>/?url=<source>), such as dims.apnews.com.
// Opt-in: unwrapping swaps the resized or optimized copy for the original image.
export const unwrapBrightspot = createQueryUnwrapper({
  anyHost: true,
  ignoreLinkFragment: true,
  path: dimsPathRegex,
  params: 'url',
  index: -1,
  plus: 'keep',
  // On any host, only an http source tells the resizer from another site's /dims4/ path.
  requireHttp: true,
})
