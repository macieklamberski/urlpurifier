import { createQueryUnwrapper } from '../utils/factories.js'

// Windows Live share form (profile.live.com/badge?url=<page>, also /badge/), never the `title=` or
// `description=` text. The service is closed, and its links open the Microsoft account page.
export const unwrapWindowsLiveShare = createQueryUnwrapper({
  hosts: 'profile.live.com',
  path: /^\/badge\/?$/i,
  params: 'url',
  ignoreLinkFragment: true,
})
