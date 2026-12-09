import { createQueryUnwrapper } from '../utils.js'

// 360 Search result click redirect (www.so.com/link?url=<target>&q=&ts=&t=).
export const unwrapSoSearch = createQueryUnwrapper({
  hosts: 'www.so.com',
  path: '/link',
  params: ['url'],
})
