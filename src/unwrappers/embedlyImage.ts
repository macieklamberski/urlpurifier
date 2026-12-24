import { createQueryUnwrapper } from '../utils/factories.js'

const imagePathRegex = /^\/(?:1\/(?:image|display)(?:\/[a-z]+)?)?$/i

// Embedly image proxy ({i,i-cdn}.embed.ly/1/{image,display}[/<action>]?url=<image>, or
// i.embed.ly/?url=<image>).
// Opt-in: unwrapping swaps the resized image for the original.
export const unwrapEmbedlyImage = createQueryUnwrapper({
  hosts: ['i.embed.ly', 'i-cdn.embed.ly'],
  path: imagePathRegex,
  params: 'url',
  ignoreLinkFragment: true,
})
