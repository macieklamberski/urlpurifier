import { createQueryUnwrapper } from '../utils/factories.js'

const hosts = 'tumblr.com'

// Tumblr share (tumblr.com/share?u=<target> or ?canonicalUrl=, /share/link?url=, and
// /widgets/share/tool?canonicalUrl=, or ?url= when canonicalUrl is empty, on www. and bare
// tumblr.com).
// Opt-in: unwrapping returns the shared page, not the form that shares it.
export const unwrapTumblrShare = createQueryUnwrapper({
  ignoreLinkFragment: true,
  shapes: [
    { hosts, path: '/share', params: ['u', 'canonicalUrl'] },
    { hosts, path: /^\/share\/link\/?$/i, params: 'url' },
    { hosts, path: '/widgets/share/tool', params: ['canonicalUrl', 'url'] },
  ],
})
