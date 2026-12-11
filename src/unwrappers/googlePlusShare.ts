import { createQueryUnwrapper } from '../utils/factories.js'

const pathRegex = /^\/(?:u\/\d+\/)?share$/i

// Google+ share (plus.google.com/share?url=<target>, also /u/<n>/share). The service closed in 2019
// and the link now redirects to a shutdown notice.
// Opt-in: unwrapping returns the shared page, not the form that shares it.
export const unwrapGooglePlusShare = createQueryUnwrapper({
  hosts: 'plus.google.com',
  path: pathRegex,
  params: ['url'],
  ignoreLinkFragment: true,
})
