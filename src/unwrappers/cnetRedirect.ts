import { createQueryUnwrapper } from '../utils/factories.js'

// CNET click redirect (dw.com.com/redir?destUrl=<target>). The host now sends every link to one
// Wikipedia address.
export const unwrapCnetRedirect = createQueryUnwrapper({
  hosts: 'dw.com.com',
  path: '/redir',
  params: 'destUrl',
})
