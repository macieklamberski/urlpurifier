import { createUnwrapper } from '../utils/factories.js'
import { uuidPattern } from '../utils/patterns.js'
import { decodePathTarget } from '../utils/targets.js'

// The target sits percent-encoded once or twice, or raw without its scheme, in one segment, between
// the campaign id and the recipient's id and email address.
const clickPathRegex = new RegExp(
  `^/Click/AddCampaignEmailClick/${uuidPattern}/(?<target>[^/]+)/${uuidPattern}/[^/]+/(?:True|False)$`,
  'i',
)

// CSE360 email click tracker
// (click.cse360.com.br/Click/AddCampaignEmailClick/<id>/<target>/<id>/<email>/<True|False>).
// Opt-in: unwrapping removes the sender's click count.
export const unwrapCse360 = createUnwrapper({
  hosts: 'click.cse360.com.br',
  unwrap: (url) => {
    const match = clickPathRegex.exec(url.pathname)

    if (!match?.groups?.target) {
      return
    }

    return decodePathTarget(match.groups.target)
  },
})
