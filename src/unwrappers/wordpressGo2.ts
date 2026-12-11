import { createQueryUnwrapper } from '../utils/factories.js'

// WordPress.com outbound link tracker (go2.wordpress.com/?id=<id>&url=<target>).
// Opt-in: unwrapping drops the publisher's commission. The id looks like an affiliate publisher id.
// Exact host, since WordPress.com hands out subdomains to third parties.
export const unwrapWordpressGo2 = createQueryUnwrapper({
  hosts: 'go2.wordpress.com',
  path: '/',
  params: ['url'],
})
