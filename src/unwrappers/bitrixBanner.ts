import { createQueryUnwrapper } from '../utils/factories.js'

// 1C-Bitrix advertising module banner click on each site's own host
// (<host>/bitrix/rk.php?id=<banner>&event1=banner&event2=click&goto=<target>).
// Opt-in: unwrapping removes the click attribution.
export const unwrapBitrixBanner = createQueryUnwrapper({
  anyHost: true,
  lastSegment: 'rk.php',
  path: '/bitrix/rk.php',
  params: ['goto'],
})
