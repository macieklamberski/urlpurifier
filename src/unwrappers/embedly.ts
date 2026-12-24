import { createQueryUnwrapper } from '../utils/factories.js'

// Embedly embed frame around the provider's player
// (cdn.embedly.com/widgets/media.html?src=<player>&url=<page>), and its older frame around the
// provider's page (media.embed.ly/1/frame?url=<page>). The player in `src` comes first, and the
// provider's page in `url` stands in when the frame names no player.
// Opt-in: unwrapping swaps the site's frame for the provider's page.
export const unwrapEmbedly = createQueryUnwrapper({
  shapes: [
    {
      hosts: ['cdn.embedly.com', 'embedly.com'],
      path: '/widgets/media.html',
      params: ['src', 'url'],
    },
    { hosts: 'media.embed.ly', path: '/1/frame', params: 'url' },
  ],
})
