import { createQueryUnwrapper } from '../utils/factories.js'

// Weibo external link page (weibo.cn/sinaurl?u=<target>, also ?toasturl=<target>).
export const unwrapWeibo = createQueryUnwrapper({
  hosts: 'weibo.cn',
  path: '/sinaurl',
  params: ['u', 'toasturl'],
})
