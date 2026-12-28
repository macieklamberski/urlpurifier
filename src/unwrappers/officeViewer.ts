import { createQueryUnwrapper } from '../utils/factories.js'

// Microsoft Office web viewer (view.officeapps.live.com/op/view.aspx?src=<document>).
// Opt-in: unwrapping returns the document file, not the page that shows it.
export const unwrapOfficeViewer = createQueryUnwrapper({
  subdomains: 'officeapps.live.com',
  path: '/op/view.aspx',
  params: 'src',
  ignoreLinkFragment: true,
})
