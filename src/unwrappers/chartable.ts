import { createPathUnwrapper } from '../utils/factories.js'

// The id is optional, but without one only a target that keeps its scheme can be told from an id.
const trackPrefixRegex = /^\/track\/(?:[a-z0-9]+\/|(?=https?:\/))/i

// Chartable download measurement prefix (chtbl.com/track/<id>/<target> and
// chrt.fm/track/<id>/<target>), where the target often drops its scheme, and the same prefix
// without an id (chtbl.com/track/<target>). Chartable closed in December 2024 and both hosts
// answer 404, so a wrapped enclosure no longer plays.
// Opt-in: unwrapping removes the publisher's download counts.
export const unwrapChartable = createPathUnwrapper({
  hosts: ['chtbl.com', 'chrt.fm'],
  targets: { encoded: true },
  prefix: trackPrefixRegex,
})
