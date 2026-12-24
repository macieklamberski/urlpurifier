import { createQueryUnwrapper } from '../utils/factories.js'

// Feishu link safety page, put on links copied out of its documents
// (security.feishu.cn/link/safety?target=<target>).
export const unwrapFeishu = createQueryUnwrapper({
  hosts: 'security.feishu.cn',
  path: '/link/safety',
  params: ['target'],
})
