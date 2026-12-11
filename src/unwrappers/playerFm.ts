import { createQueryUnwrapper } from '../utils/factories.js'

const hosts = 'player.fm'

// Player FM feed importer and subscribe link (player.fm/importer/feed?url=<feed>, also
// /subscribe?id=<feed>).
// Opt-in: unwrapping returns the feed, not the reader's or app's page that adds or plays it.
export const unwrapPlayerFm = createQueryUnwrapper({
  ignoreLinkFragment: true,
  shapes: [
    { hosts, path: '/importer/feed', params: 'url' },
    { hosts, path: '/subscribe', params: 'id' },
  ],
})
