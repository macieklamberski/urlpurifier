import { createQueryUnwrapper } from '../utils/factories.js'

// Gitee external link redirect (gitee.com/link?target=<target>).
export const unwrapGitee = createQueryUnwrapper({
  hosts: 'gitee.com',
  path: '/link',
  params: ['target'],
})
