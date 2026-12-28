import { createQueryUnwrapper } from '../utils/factories.js'

const linkPathRegex = /^\/livedoor\/[^/]+\/\d+\/[\da-f]+$/i

// Livedoor Blog outbound link redirect (extlink.blogsys.jp/livedoor/<blog>/<post id>/<hash>?u=
// <target>). The host has no address.
export const unwrapLivedoorBlogLink = createQueryUnwrapper({
  hosts: 'extlink.blogsys.jp',
  path: linkPathRegex,
  params: 'u',
})
