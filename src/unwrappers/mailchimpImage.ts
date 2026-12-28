import { decodePercent } from 'trousse'
import { createUnwrapper } from '../utils/factories.js'

const sourcePathRegex = /^\/(?<scheme>https?)\/(?<source>.+)$/i

// Mailchimp image resizer (dim.mcusercontent.com/<scheme>/<encoded host and path>?w=<width>).
// An image uploaded to Mailchimp, `/cs/<account>/images/<id>`, holds no source.
// Opt-in: unwrapping swaps the resized or optimized copy for the original image.
export const unwrapMailchimpImage = createUnwrapper({
  hosts: 'dim.mcusercontent.com',
  ignoreLinkFragment: true,
  unwrap: (url) => {
    const groups = sourcePathRegex.exec(url.pathname)?.groups

    if (!groups) {
      return
    }

    return `${groups.scheme}://${decodePercent(groups.source)}`
  },
})
