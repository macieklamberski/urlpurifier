import { createQueryUnwrapper } from '../utils/factories.js'

const roverPathRegex = /^\/rover\/\d+\/[\d-]+\/\d+$/i

// eBay Rover affiliate redirect (rover.ebay.<TLD>/rover/<n>/<campaign>/<n>?mpre=<target>, or the
// older ?loc=<target>).
// Opt-in: unwrapping drops the publisher's commission.
export const unwrapEbayRover = createQueryUnwrapper({
  brands: 'ebay',
  match: /^rover\.ebay\./,
  path: roverPathRegex,
  params: ['mpre', 'loc'],
})
