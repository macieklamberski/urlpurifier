import { createQueryUnwrapper } from '../utils/factories.js'

// Trend Micro Click Time Protection (<product>-ctp.trendmicro.com/wis/clicktime/v1/query
// ?url=<target>, also on <product>-urlprotect.trendmicro.com), one host per product and version.
// Opt-in: unwrapping skips the gateway's click-time check of the target.
export const unwrapTrendMicro = createQueryUnwrapper({
  subdomains: 'trendmicro.com',
  path: '/wis/clicktime/v1/query',
  params: ['url'],
})
