import { createPathUnwrapper } from '../utils/factories.js'

// Ello outbound link redirect (o.ello.co/<target>). The host has no address.
export const unwrapEllo = createPathUnwrapper({
  hosts: 'o.ello.co',
  prefix: /^\/(?=https?:)/i,
})
