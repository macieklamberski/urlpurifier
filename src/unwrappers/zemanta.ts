import { createQueryUnwrapper } from '../utils/factories.js'

// Zemanta related-article redirect (r.zemanta.com/?u=<target>&a=<id>&rid=<uuid>&e=<hash>).
export const unwrapZemanta = createQueryUnwrapper({
  hosts: 'r.zemanta.com',
  path: '/',
  params: ['u'],
})
