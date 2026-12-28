import { decodePercent } from 'trousse'
import { createUnwrapper } from '../utils/factories.js'

const sourcePathRegex =
  /^\/external\/[\w-]{43}\/(?:(?<query>%3f[^/]*)\/)?(?<scheme>https?)\/(?<source>.+)$/i
// A file uploaded to Discord answers 404 without a signature that expires.
const attachmentRegex = /^(?:cdn|media)\.discordapp\.(?:com|net)\/(?:ephemeral-)?attachments\//i

// Discord image proxy
// (images-ext-<n>.discordapp.net/external/<signature>/<encoded query>/<scheme>/<host>/<path>),
// where the source's own query comes before its scheme and the link's query is Discord's.
// Opt-in: unwrapping swaps the resized or optimized copy for the original image.
export const unwrapDiscordImage = createUnwrapper({
  subdomains: 'discordapp.net',
  ignoreLinkFragment: true,
  unwrap: (url) => {
    const groups = sourcePathRegex.exec(url.pathname)?.groups

    if (!groups || attachmentRegex.test(groups.source)) {
      return
    }

    return decodePercent(`${groups.scheme}://${groups.source}${groups.query ?? ''}`)
  },
})
