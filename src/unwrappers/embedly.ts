import { createQueryUnwrapper, createUnwrapper } from '../utils/factories.js'

const hosts = ['cdn.embedly.com', 'embedly.com']
const imageHosts = ['i.embed.ly', 'i-cdn.embed.ly']

const imagePathRegex = /^\/(?:1\/(?:image|display)(?:\/[a-z]+)?)?$/i

const extractPlayer = createQueryUnwrapper({
  shapes: [
    { hosts, path: '/widgets/media.html', params: ['src', 'url'] },
    { hosts: 'media.embed.ly', path: '/1/frame', params: 'url' },
  ],
})

const extractImage = createQueryUnwrapper({
  hosts: imageHosts,
  path: imagePathRegex,
  params: 'url',
  ignoreLinkFragment: true,
})

// Embedly embed frame around the provider's player
// (cdn.embedly.com/widgets/media.html?src=<player>&url=<page>), its older frame around the
// provider's page (media.embed.ly/1/frame?url=<page>), and its image proxy
// ({i,i-cdn}.embed.ly/1/{image,display}[/<action>]?url=<image>, or i.embed.ly/?url=<image>). The
// player in `src` comes first, and the provider's page in `url` stands in when the frame names no
// player.
// Opt-in: unwrapping swaps the site's frame for the provider's page, and the resized image for the
// original.
export const unwrapEmbedly = createUnwrapper({
  hosts: [...hosts, 'media.embed.ly', ...imageHosts],
  ignoreLinkFragment: true,
  unwrap: (url, options) => {
    return extractPlayer(url, options) ?? extractImage(url, options)
  },
})
