import { createQueryUnwrapper } from '../utils/factories.js'

// ShopStyle retailer click (api.shopstyle.com/action/apiVisitRetailer?url=<target>). The host has
// no address.
export const unwrapShopstyle = createQueryUnwrapper({
  hosts: 'api.shopstyle.com',
  path: '/action/apiVisitRetailer',
  params: 'url',
})
