import { createPathUnwrapper } from '../utils/factories.js'

const trackPrefixRegex = /^\/track\//i

// LetsCast download measurement prefix (letscast.fm/track/<target>). The target is LetsCast's own
// audio server, such as lc.podcast-hosting.org/<path>, which serves the file itself.
// Opt-in: unwrapping removes the publisher's download counts.
export const unwrapLetscast = createPathUnwrapper({
  hosts: 'letscast.fm',
  prefix: trackPrefixRegex,
})
