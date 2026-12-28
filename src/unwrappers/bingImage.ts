import { createQueryUnwrapper } from '../utils/factories.js'

const thumbnailPathRegex = /^\/th(?:\/id\/[^/]+)?\/?$/i

// Bing image search, in three shapes. A thumbnail with no source in its query stays as it is:
// - thumbnail ({th,www}.bing.com/th/id/<id>?riu=<source>, /th?id=<id>, or `rurl` for a GIF).
// - image page (<subdomain>.bing.com/images/search?view=detailV2&mediaurl=<source>).
// - old thumbnail (ts<1-4>.mm.bing.net/images/thumbnail.aspx?url=<source>), which answers 400.
// Opt-in: unwrapping swaps the resized or optimized copy for the original image.
export const unwrapBingImage = createQueryUnwrapper({
  ignoreLinkFragment: true,
  shapes: [
    { hosts: ['th.bing.com', 'bing.com'], path: thumbnailPathRegex, params: ['riu', 'rurl'] },
    { domains: 'bing.com', path: '/images/search', params: 'mediaurl' },
    {
      hosts: ['ts1.mm.bing.net', 'ts2.mm.bing.net', 'ts3.mm.bing.net', 'ts4.mm.bing.net'],
      path: '/images/thumbnail.aspx',
      params: 'url',
    },
  ],
})
