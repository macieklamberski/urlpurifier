import { createQueryUnwrapper } from '../utils/factories.js'

// Baidu image search thumbnail (timgsa.baidu.com/timg?image&size=<size>&src=<source>). The host
// is gone.
export const unwrapBaiduImage = createQueryUnwrapper({
  hosts: 'timgsa.baidu.com',
  path: '/timg',
  params: 'src',
  ignoreLinkFragment: true,
})
