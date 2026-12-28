import { createQueryUnwrapper } from '../utils/factories.js'

// ShopStyle retailer click (api.shopstyle.com/action/apiVisitRetailer?url=<target>, also on
// www.shopstyle.com). Neither host has an address.
export const unwrapShopstyle = createQueryUnwrapper({
  hosts: ['api.shopstyle.com', 'www.shopstyle.com'],
  path: '/action/apiVisitRetailer',
  params: 'url',
})
