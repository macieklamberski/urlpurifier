import { brandEndingPattern, createQueryUnwrapper } from '../utils.js'

const googleNewsHostRegex = new RegExp(String.raw`^news\.google\.${brandEndingPattern}$`)

// Google News legacy redirect (news.google.<TLD>/news/url?url=<target>).
// Modern news.google.<TLD>/articles/<base64> URLs aren't unwrappable client-side.
export const unwrapGoogleNews = createQueryUnwrapper({
  brands: 'google',
  match: googleNewsHostRegex,
  path: '/news/url',
  params: ['url'],
})
