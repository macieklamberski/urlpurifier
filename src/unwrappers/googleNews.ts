import { createQueryUnwrapper, getBrandHostCheck } from '../utils.js'

// Google News legacy redirect (news.google.<TLD>/news/url?url=<target>).
// Modern news.google.<TLD>/articles/<base64> URLs aren't unwrappable client-side.
export const unwrapGoogleNews = createQueryUnwrapper({
  brands: 'google',
  match: getBrandHostCheck('google', /^news\.$/),
  path: '/news/url',
  params: ['url'],
})
