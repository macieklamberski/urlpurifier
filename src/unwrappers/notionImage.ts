import { encodedSchemePattern } from '../constants.js'
import { createUnwrapper } from '../utils/factories.js'
import { readPathTarget } from '../utils/targets.js'

const pathPrefixRegex = new RegExp(`^/image/(?=${encodedSchemePattern})`, 'i')
// Notion's two storage buckets answer 403 without a signature, which only its own copy adds.
const privateSourceRegex =
  /^https?:\/\/(?:prod-files-secure\.s3\.|s3[^/]*\/secure\.notion-static\.com\/)/i

// Notion image proxy, on Notion's app and every published site
// ({www.notion.so,app.notion.com,<name>.notion.site}/image/<source>).
// Opt-in: unwrapping swaps the resized copy for the original image.
export const unwrapNotionImage = createUnwrapper({
  domains: ['app.notion.com', 'notion.site', 'notion.so'],
  ignoreLinkFragment: true,
  unwrap: (url) => {
    const source = readPathTarget(url, pathPrefixRegex)

    if (!source || privateSourceRegex.test(source)) {
      return
    }

    return source
  },
})
