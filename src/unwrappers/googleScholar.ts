import { createQueryUnwrapper, getBrandHostCheck } from '../utils.js'

// Google Scholar search-result redirect (scholar.google.<TLD>/scholar_url?url=<target>), also
// Scholar Alert links that carry the target in q (/scholar_url?hl=<lang>&q=<target>&scisig=<sig>).
export const unwrapGoogleScholar = createQueryUnwrapper({
  brands: 'google',
  match: getBrandHostCheck('google', /^scholar\.$/),
  path: '/scholar_url',
  params: ['url', 'q'],
})
