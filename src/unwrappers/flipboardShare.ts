import { createQueryUnwrapper } from '../utils/factories.js'

const pathRegex = /^\/bookmarklet\/popout\/?$/i

// Flipboard share (share.flipboard.com/bookmarklet/popout?v=2&url=<target>&title=<title>, with or
// without a trailing slash, also on flipboard.com and www.flipboard.com).
// Opt-in: unwrapping returns the shared page, not the form that shares it.
export const unwrapFlipboardShare = createQueryUnwrapper({
  hosts: ['share.flipboard.com', 'flipboard.com'],
  path: pathRegex,
  // The `title=` beside it is the story's free-text title, and `v=` is a version or a title.
  params: ['url'],
  ignoreLinkFragment: true,
})
