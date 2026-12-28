import { createQueryUnwrapper } from '../utils/factories.js'

// Wumii related posts click (app.wumii.com/ext/redirect.htm?url=<target>, also /ext/redirect),
// which answers 403. `from=` beside it is the page the link sits on.
export const unwrapWumii = createQueryUnwrapper({
  hosts: 'app.wumii.com',
  path: ['/ext/redirect.htm', '/ext/redirect'],
  params: 'url',
})
