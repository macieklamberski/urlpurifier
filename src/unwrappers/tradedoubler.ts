import { createQueryUnwrapper } from '../utils/factories.js'

const clickHosts = [
  'clk.tradedoubler.com',
  'clkuk.tradedoubler.com',
  'clkde.tradedoubler.com',
  'tracker.tradedoubler.com',
]

const landingHosts = ['redir.tradedoubler.com', 'redirects.tradedoubler.com']

// Tradedoubler affiliate redirect (?url=<target> on /click at clk., clkuk., clkde. and tracker.
// tradedoubler.com) and its landing page redirect (?_td_deeplink=<target> on /projectr/ at redir.
// and redirects.tradedoubler.com).
// Opt-in: unwrapping drops the publisher's commission.
export const unwrapTradedoubler = createQueryUnwrapper({
  shapes: [
    { hosts: clickHosts, path: '/click', params: 'url' },
    { hosts: landingHosts, path: /^\/projectr\/?$/i, params: '_td_deeplink' },
  ],
})
