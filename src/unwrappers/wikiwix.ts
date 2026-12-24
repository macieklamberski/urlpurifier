import { createQueryUnwrapper } from '../utils/factories.js'

// Wikiwix archive snapshot (archive.wikiwix.com/cache/?url=<target> or /cache/index2.php?url=
// <target>, and wikiwix.com/cache/?url=<target>).
// Opt-in: unwrapping returns the live page, not the copy.
export const unwrapWikiwix = createQueryUnwrapper({
  ignoreLinkFragment: true, // Wikiwix's own page reads `#federation=`
  shapes: [
    { hosts: ['archive.wikiwix.com', 'wikiwix.com'], path: '/cache/', params: 'url' },
    // wikiwix.com answers /cache/index2.php with a 404.
    { hosts: 'archive.wikiwix.com', path: '/cache/index2.php', params: 'url' },
  ],
})
