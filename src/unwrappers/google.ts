import { createQueryUnwrapper } from '../utils/factories.js'

// Google redirect (google.<TLD>/url?url=<target> or google.<TLD>/url?q=<target>).
export const unwrapGoogle = createQueryUnwrapper({
  brands: 'google',
  path: '/url',
  params: ['url', 'q'],
})
