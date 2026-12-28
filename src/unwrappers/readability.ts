import { createQueryUnwrapper } from '../utils/factories.js'

// Readability reading view of a page (www.readability.com/read?url=<page>). The service is closed,
// and the domain now holds another site.
export const unwrapReadability = createQueryUnwrapper({
  hosts: 'www.readability.com',
  path: '/read',
  params: 'url',
})
