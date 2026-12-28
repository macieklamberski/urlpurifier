import { createQueryUnwrapper } from '../utils/factories.js'

// Google Reader share and edit form (www.google.com/reader/link?url=<page>, also ?op=edit&bkmk=
// <page>), never `srcUrl`, the site the page came from. The service is closed.
export const unwrapGoogleReaderShare = createQueryUnwrapper({
  brands: 'google',
  path: '/reader/link',
  params: ['url', 'bkmk'],
  ignoreLinkFragment: true,
})
