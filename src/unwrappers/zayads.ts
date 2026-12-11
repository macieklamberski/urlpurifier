import { createPathUnwrapper } from '../utils/factories.js'
import { base64UrlCharPattern } from '../utils/patterns.js'

const campaignPrefixRegex = new RegExp(`^/${base64UrlCharPattern}{22}/`)

// ZayAds download measurement prefix (track.zayads.ru/<campaign id>/<target>), where the
// campaign id is 22 base64url characters and the target keeps its scheme.
// Opt-in: unwrapping removes the publisher's download counts.
export const unwrapZayads = createPathUnwrapper({
  hosts: 'track.zayads.ru',
  prefix: campaignPrefixRegex,
})
