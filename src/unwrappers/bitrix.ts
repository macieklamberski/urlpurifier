import { createQueryUnwrapper } from '../utils/factories.js'

// 1C-Bitrix statistics module outbound link counter on each site's own host
// (<host>/bitrix/redirect.php?event1=&event2=&event3=&goto=<target>).
// Opt-in: unwrapping removes the site's count of which links get clicked.
export const unwrapBitrix = createQueryUnwrapper({
  anyHost: true,
  lastSegment: 'redirect.php',
  path: '/bitrix/redirect.php',
  params: ['goto'],
})
