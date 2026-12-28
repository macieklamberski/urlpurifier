import { createQueryUnwrapper } from '../utils/factories.js'

// Flattr auto-submit button (flattr.com/submit/auto?user_id=<creator>&url=<page>&title=…), which
// registers the page as a thing to support for the creator.
// Flattr is closed, and its page says so.
export const unwrapFlattrSubmit = createQueryUnwrapper({
  hosts: 'flattr.com',
  path: '/submit/auto',
  params: ['url'],
  ignoreLinkFragment: true,
})
