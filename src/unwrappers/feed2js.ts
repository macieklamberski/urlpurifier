import { createQueryUnwrapper } from '../utils/factories.js'

// Feed2JS feed widget ([www.]feed2js.org/feed2js.php?src=<feed>, and its copy on
// [www.]feedroll.com/rssviewer/feed2js.php?src=<feed>).
// Opt-in: unwrapping returns the feed the tool was given, not the tool's view of it.
export const unwrapFeed2js = createQueryUnwrapper({
  ignoreLinkFragment: true,
  shapes: [
    { hosts: 'feed2js.org', path: '/feed2js.php', params: 'src' },
    { hosts: 'feedroll.com', path: '/rssviewer/feed2js.php', params: 'src' },
  ],
})
