import { createQueryUnwrapper } from '../utils/factories.js'

// Tencent Tucao support forum outbound link page (support.qq.com/products/<id>/link-jump
// ?jump=<target>, also on txc.qq.com and under /embed/phone/<id>/).
export const unwrapQqSupport = createQueryUnwrapper({
  hosts: ['support.qq.com', 'txc.qq.com'],
  path: /^\/(?:products|embed\/phone)\/\d+\/link-jump$/i,
  params: ['jump'],
})
