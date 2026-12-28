import { createQueryUnwrapper } from '../utils/factories.js'

const pathRegex = /^\/[^/]+_\d+\.html$/i

// Partner program click (campaign.loginbereich.net/<shop>_<campaign>.html?deeplink=<target>), which
// the Kopp Verlag shop runs.
// Opt-in: unwrapping drops the publisher's commission.
export const unwrapLoginbereich = createQueryUnwrapper({
  hosts: 'campaign.loginbereich.net',
  path: pathRegex,
  params: 'deeplink',
})
