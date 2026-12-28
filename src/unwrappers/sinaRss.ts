import { createQueryUnwrapper } from '../utils/factories.js'

// Sina RSS click redirect (go.rss.sina.com.cn/redirect.php?url=<target>). It now sends every link
// to Sina's home page.
export const unwrapSinaRss = createQueryUnwrapper({
  hosts: 'go.rss.sina.com.cn',
  path: '/redirect.php',
  params: 'url',
})
