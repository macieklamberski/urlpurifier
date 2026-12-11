import { createQueryUnwrapper } from '../utils/factories.js'

// Narrativ affiliate redirect (api.narrativ.com/api/v0/{client_redirect,redirect}/?url=<target>) on
// narrativ.com, api.narrativ.com and events.release.narrativ.com, and its Howl commerce link
// (howl.link/link?url=<target>, also /link/, howl.me and shop-links.co).
// Opt-in: unwrapping drops the publisher's commission. Real-time auction bidding routes the click,
// so `url` may not be where it lands.
export const unwrapNarrativ = createQueryUnwrapper({
  shapes: [
    { hosts: ['howl.link', 'howl.me', 'shop-links.co'], path: /^\/link\/?$/i, params: 'url' },
    {
      hosts: ['narrativ.com', 'api.narrativ.com', 'events.release.narrativ.com'],
      path: /^\/api\/v\d+\/(?:client_)?redirect\/?$/i,
      params: 'url',
    },
  ],
})
