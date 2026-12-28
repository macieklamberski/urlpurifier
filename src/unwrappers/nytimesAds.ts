import { createQueryUnwrapper } from '../utils/factories.js'

// New York Times ad click (www.nytimes.com/adx/bin/adx_click.html?type=goto&…&goto=<target>).
// The path answers 404.
export const unwrapNytimesAds = createQueryUnwrapper({
  hosts: 'www.nytimes.com',
  path: '/adx/bin/adx_click.html',
  params: 'goto',
})
