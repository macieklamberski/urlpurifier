import { createQueryUnwrapper } from '../utils/factories.js'

// Seesaa affiliate link (www.seesaa.jp/afr.pl?affiliate_id=<id>&url=<target>), a page the site no
// longer has.
export const unwrapSeesaaAffiliate = createQueryUnwrapper({
  hosts: 'www.seesaa.jp',
  path: '/afr.pl',
  params: 'url',
})
