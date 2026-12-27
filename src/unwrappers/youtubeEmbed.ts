import { isHostOrSubdomainOf, toRawUrl } from 'trousse'
import { createUnwrapper } from '../utils/factories.js'
import { readPathTarget, repairTarget } from '../utils/targets.js'

const playerPathRegex = /^\/(?:embed|v)\//i

const hosts = ['youtube.com', 'youtube-nocookie.com']
const targetHosts = [...hosts, 'youtu.be']

// A whole YouTube address pasted where the player takes a video id
// (www.youtube.com/embed/<target>, or /v/). The player stays black, unless the target names a
// playlist, whose `list` param it reads.
export const unwrapYoutubeEmbed = createUnwrapper({
  hosts,
  unwrap: (url, options) => {
    const target = readPathTarget(url, playerPathRegex, options)

    if (!target) {
      return
    }

    // Sites also paste a thumbnail or a page of their own there, which no player renders.
    const repaired = repairTarget(toRawUrl(target), undefined, options)

    if (repaired && isHostOrSubdomainOf(repaired, targetHosts)) {
      return target
    }
  },
})
