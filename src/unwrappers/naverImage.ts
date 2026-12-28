import { createQueryUnwrapper } from '../utils/factories.js'

// Naver image resizers, for search results (search.pstatic.net/common/?src=<source>) and for posts
// (dthumb-phinf.pstatic.net/?src=<source>).
// Opt-in: unwrapping swaps the resized or optimized copy for the original image.
export const unwrapNaverImage = createQueryUnwrapper({
  shapes: [
    { hosts: 'search.pstatic.net', path: ['/common', '/common/'], params: 'src' },
    { hosts: 'dthumb-phinf.pstatic.net', path: '/', params: 'src' },
  ],
  ignoreLinkFragment: true,
})
