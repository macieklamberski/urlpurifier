import { createQueryUnwrapper } from '../utils/factories.js'

// TikTok outbound link shim for profile bio links (www.tiktok.com/link/v2?target=<target>).
export const unwrapTiktok = createQueryUnwrapper({
  hosts: 'tiktok.com',
  path: '/link/v2',
  params: ['target'],
})
