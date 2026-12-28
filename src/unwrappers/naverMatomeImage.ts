import { createQueryUnwrapper } from '../utils/factories.js'

// Image resizer of Naver Matome ({rr.img,rr.img1}.naver.jp/mig?src=<source>), which closed in 2020.
export const unwrapNaverMatomeImage = createQueryUnwrapper({
  hosts: ['rr.img.naver.jp', 'rr.img1.naver.jp'],
  path: '/mig',
  params: 'src',
  ignoreLinkFragment: true,
})
