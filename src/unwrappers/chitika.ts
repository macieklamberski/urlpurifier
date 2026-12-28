import { createQueryUnwrapper } from '../utils/factories.js'

// Chitika contextual ad click (linx.chitika.net/track?target=<target>). Chitika closed in 2019, and
// captures from 2009 show the click forwarding to the target.
export const unwrapChitika = createQueryUnwrapper({
  hosts: 'linx.chitika.net',
  path: '/track',
  params: ['target'],
})
