import { createQueryUnwrapper } from '../utils/factories.js'

// Affitch affiliate link of a Japanese shop (c.affitch.com/?ref=<publisher>&url=<target>).
// Opt-in: unwrapping drops the publisher's commission.
export const unwrapAffitch = createQueryUnwrapper({
  hosts: 'c.affitch.com',
  path: '/',
  params: 'url',
})
