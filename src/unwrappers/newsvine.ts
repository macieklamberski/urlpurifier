import { createQueryUnwrapper } from '../utils/factories.js'

// Newsvine's save buttons (newsvine.com/_tools/seed&save?u=<page>&h=<title>, also /_tools/seed and
// /_wine/save). Some write `url=<page>;title=<title>`, which holds the title in the same param.
// The service is closed.
export const unwrapNewsvine = createQueryUnwrapper({
  hosts: 'newsvine.com',
  path: ['/_tools/seed', '/_tools/seed&save', '/_wine/save'],
  params: ['u', 'url'],
  ignoreLinkFragment: true,
  decode: (value) => value.split(';title=', 1)[0],
})
