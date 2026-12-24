import { createQueryUnwrapper, createUnwrapper } from '../utils/factories.js'

const extractRedirect = createQueryUnwrapper({
  brands: 'google',
  path: '/url',
  params: ['url', 'q'],
})

// Google's own page state follows the `#`, as in `#imgrc=<id>`, never the target's fragment.
const extractImageResult = createQueryUnwrapper({
  brands: 'google',
  path: '/imgres',
  params: ['imgrefurl', 'imgurl'],
  ignoreLinkFragment: true,
})

// Google redirect (google.<TLD>/url?url=<target> or google.<TLD>/url?q=<target>), and the Google
// Images result frame ({www,images}.google.<TLD>/imgres?imgrefurl=<page>&imgurl=<image>), whose
// image stands in when it names no page.
export const unwrapGoogle = createUnwrapper({
  brands: 'google',
  ignoreLinkFragment: true,
  unwrap: (url, options) => {
    return extractRedirect(url, options) ?? extractImageResult(url, options)
  },
})
