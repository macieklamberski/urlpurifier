import { decodeBase64Url } from 'trousse'
import { createQueryUnwrapper } from '../utils/factories.js'

export const hosts = [
  'bing.com',
  'www4.bing.com',
  'cn.bing.com',
  'ssl.bing.com',
  'global.bing.com',
  'bing.de',
]

const bingPrefixRegex = /^a\d/

const decodeClickValue = (value: string): string | undefined => {
  if (!bingPrefixRegex.test(value)) {
    return
  }

  return decodeBase64Url(value.slice(2))
}

// Bing redirects, in two shapes:
// - search result (www.bing.com/ck/a?u=a1<base64url>). The `u` parameter is a base64url-encoded
//   URL prefixed by a two-byte version marker (`a1`, `a2`, ...).
// - news click (www.bing.com/news/apiclick.aspx?url=<target>), the item link in Bing News RSS.
export const unwrapBing = createQueryUnwrapper({
  shapes: [
    { hosts, path: '/news/apiclick.aspx', params: 'url' },
    { hosts, path: '/ck/a', params: 'u', decode: decodeClickValue },
  ],
})
