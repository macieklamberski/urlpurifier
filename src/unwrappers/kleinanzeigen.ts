import { createQueryUnwrapper } from '../utils/factories.js'

// Kleinanzeigen leaving page (www.kleinanzeigen.de/externer-link-weiterleitung.html?to=<target>),
// also under the site's older name ebay-kleinanzeigen.de, where the page answers 410.
export const unwrapKleinanzeigen = createQueryUnwrapper({
  hosts: ['www.kleinanzeigen.de', 'www.ebay-kleinanzeigen.de'],
  path: '/externer-link-weiterleitung.html',
  params: 'to',
})
