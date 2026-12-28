import { createQueryUnwrapper } from '../utils/factories.js'

const hosts = [
  'facebook.com',
  'm.facebook.com',
  'web.facebook.com',
  'pt-br.facebook.com',
  'de.facebook.com',
]

const sharerPathRegex = /^\/(?:sharer(?:\/sharer)?(?:\.php)?|share\.php)\/?$/i
const hrefPrefixRegex = /^href=(?=https?:)/i

// One CMS writes its share link as `u=href=<target>`, the attribute name kept in the value.
const stripHrefPrefix = (value: string): string => {
  return value.replace(hrefPrefixRegex, '')
}

// Facebook share (facebook.com/sharer/sharer.php?u=<target>, /sharer.php, /share.php, /sharer,
// p[url]=, /dialog/share?href=, /dialog/feed and /dialog/send ?link=, never redirect_uri, on www.,
// bare, m., web., pt-br. and de.facebook.com).
// Opt-in: unwrapping returns the shared page, not the form that shares it.
export const unwrapFacebookShare = createQueryUnwrapper({
  ignoreLinkFragment: true,
  shapes: [
    { hosts, path: sharerPathRegex, params: 'u' },
    { hosts, path: sharerPathRegex, params: 'u', decode: stripHrefPrefix },
    { hosts, path: sharerPathRegex, params: 'p[url]' },
    { hosts, path: /^\/dialog\/share\/?$/i, params: 'href' },
    { hosts, path: /^\/dialog\/(?:feed|send)\/?$/i, params: 'link' },
  ],
})
