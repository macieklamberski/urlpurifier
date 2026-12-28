import { createQueryUnwrapper } from '../utils/factories.js'

// Google Bookmarks add and edit form (www.google.com/bookmarks/mark?op=edit&bkmk=<target>, also
// ?op=add).
// The service is closed, and its links answer 404.
export const unwrapGoogleBookmarks = createQueryUnwrapper({
  hosts: 'google.com',
  path: '/bookmarks/mark',
  params: ['bkmk'],
  ignoreLinkFragment: true,
})
