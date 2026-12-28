import { createQueryUnwrapper } from '../utils/factories.js'

const hosts = 'newsvine.com'
const path = ['/_tools/seed', '/_tools/seed&save', '/_wine/save']

// Newsvine's save buttons (newsvine.com/_tools/seed&save?u=<page>&h=<title>, also /_tools/seed and
// /_wine/save). Some write a space before `u`, others `url=<page>;title=<title>`, which holds the
// title in the same param. The service is closed.
export const unwrapNewsvine = createQueryUnwrapper({
  ignoreLinkFragment: true,
  shapes: [
    { hosts, path, params: ['u', ' u'] },
    { hosts, path, params: 'url', decode: (value) => value.split(';title=', 1)[0] },
  ],
})
