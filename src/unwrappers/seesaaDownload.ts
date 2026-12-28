import { createQueryUnwrapper } from '../utils/factories.js'

// Seesaa Blog file links (blog.seesaa.jp/pages/tools/download/play?d=<id>&u=<target>), and the
// warning page in front of a download, on /index.
// Opt-in: unwrapping removes the publisher's download counts.
export const unwrapSeesaaDownload = createQueryUnwrapper({
  hosts: 'blog.seesaa.jp',
  path: ['/pages/tools/download/index', '/pages/tools/download/play'],
  params: 'u',
})
