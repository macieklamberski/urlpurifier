import { createQueryUnwrapper } from '../utils/factories.js'

// Chimpfeedr feed mixer image proxy (chimpfeedr.com/img/?url=<source>&width=<width>), whose host
// has no address any more.
export const unwrapChimpfeedr = createQueryUnwrapper({
  hosts: 'chimpfeedr.com',
  path: /^\/img\/?$/i,
  params: 'url',
  ignoreLinkFragment: true,
})
