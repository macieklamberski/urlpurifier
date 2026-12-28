import { createPathUnwrapper, createQueryUnwrapper, createUnwrapper } from '../utils/factories.js'

const hosts = 'steamcommunity.com'
const pathPrefixRegex = /^\/linkfilter\//i

const extractQuery = createQueryUnwrapper({
  hosts,
  path: '/linkfilter/',
  params: ['url', 'u'],
})

const extractPath = createPathUnwrapper({
  hosts,
  prefix: pathPrefixRegex,
})

// Steam outbound link filter (steamcommunity.com/linkfilter/?url=<target> or ?u=<target>, and the
// older /linkfilter/<target>).
export const unwrapSteamLinkfilter = createUnwrapper({
  hosts,
  unwrap: (url, options) => {
    return extractQuery(url, options) ?? extractPath(url, options)
  },
})
