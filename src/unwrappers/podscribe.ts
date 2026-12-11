import { createPathUnwrapper } from '../utils/factories.js'

const rssPrefixRegex = /^\/rss\/p\//i

// Podscribe download measurement prefix (pscrb.fm/rss/p/<target> and
// verifi.podscribe.com/rss/p/<target>), where the target often drops its scheme.
// Opt-in: unwrapping removes the publisher's download counts.
export const unwrapPodscribe = createPathUnwrapper({
  hosts: ['pscrb.fm', 'verifi.podscribe.com'],
  prefix: rssPrefixRegex,
})
