import { createQueryUnwrapper } from '../utils/factories.js'

// Zemanta related-article redirect (r.zemanta.com/?u=<target>&a=<id>&rid=<uuid>&e=<hash>).
// The service is closed, and its host has no address.
export const unwrapZemanta = createQueryUnwrapper({
  hosts: 'r.zemanta.com',
  path: '/',
  params: ['u'],
})
