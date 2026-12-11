import { createQueryUnwrapper } from '../utils/factories.js'

const pathRegex = /^\/(?:remotelink|dodaj(?:\/link|-link)?)\/?$/i

// Wykop add-link form (wykop.pl/dodaj?url=<target>, also /dodaj/link, /dodaj-link and the former
// /remotelink, on www. and bare wykop.pl).
// Opt-in: unwrapping returns the shared page, not the form that shares it.
export const unwrapWykop = createQueryUnwrapper({
  hosts: 'wykop.pl',
  path: pathRegex,
  // The `title=` and `desc=` beside it are the find's own text, never a carrier.
  params: ['url'],
  ignoreLinkFragment: true,
})
