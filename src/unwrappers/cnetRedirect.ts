import { createQueryUnwrapper } from '../utils/factories.js'

const redirectPathRegex = /^\/redir(?:\/[^/]+)?$/i

// CNET click redirect (dw.com.com/redir?destUrl=<target>, also /redir/<file name> on a podcast or
// video file). The host now sends every link to one Wikipedia address.
export const unwrapCnetRedirect = createQueryUnwrapper({
  hosts: 'dw.com.com',
  path: redirectPathRegex,
  params: 'destUrl',
})
