import { createQueryUnwrapper } from '../utils.js'
import { googleTldPattern } from './google.js'

const scholarHostRegex = new RegExp(String.raw`^scholar\.google\.${googleTldPattern}$`)

// Google Scholar search-result redirect (scholar.google.<TLD>/scholar_url?url=<target>), also
// Scholar Alert links that carry the target in q (/scholar_url?hl=<lang>&q=<target>&scisig=<sig>).
export const unwrapGoogleScholar = createQueryUnwrapper({
  brands: 'google',
  match: scholarHostRegex,
  path: '/scholar_url',
  params: ['url', 'q'],
})
