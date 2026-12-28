import { createQueryUnwrapper } from '../utils/factories.js'

// Google Docs viewer (docs.google.com/viewer?url=<document>, also /gview and /viewerng/viewer, each
// on drive.google.com too).
// Opt-in: unwrapping returns the document file, not the page that shows it.
export const unwrapGoogleDocsViewer = createQueryUnwrapper({
  hosts: ['docs.google.com', 'drive.google.com'],
  path: ['/viewer', '/gview', '/viewerng/viewer'],
  params: 'url',
  ignoreLinkFragment: true, // The viewer's own page position, as in `#:0.page.5`
})
