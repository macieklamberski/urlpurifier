import { createPathUnwrapper } from '../utils/factories.js'

const prefixRegex = /^\/(?=https?(?::|%3A))/i

// moapi.net referrer-hiding redirect (l.moapi.net/<target>).
export const unwrapMoapi = createPathUnwrapper({
  hosts: 'l.moapi.net',
  prefix: prefixRegex,
})
