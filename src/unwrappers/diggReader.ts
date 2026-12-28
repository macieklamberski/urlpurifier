import { createPathUnwrapper } from '../utils/factories.js'

// Digg Reader subscribe link (digg.com/reader/search/<feed>). The reader is closed, and its links
// answer 404.
export const unwrapDiggReader = createPathUnwrapper({
  hosts: 'digg.com',
  prefix: /^\/reader\/search\/(?=https?(?::|%3A))/i,
  ignoreLinkFragment: true,
})
