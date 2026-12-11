import { decodeBase64 } from 'trousse'
import { createQueryUnwrapper } from '../utils/factories.js'

const domains = ['acemlna.com', 'acemlnb.com', 'acemlnc.com', 'acemlnd.com']

// ActiveCampaign ACEML link tracker (<host>.acemln[a-d].com/Prod/link-tracker
// ?redirectUrl=<base64>). The redirectUrl param is base64 of the target, plain or percent-encoded,
// or the plain target itself.
// Opt-in: unwrapping removes the sender's click count.
export const unwrapAceml = createQueryUnwrapper({
  shapes: [
    {
      subdomains: domains,
      path: '/Prod/link-tracker',
      params: 'redirectUrl',
      decode: decodeBase64,
    },
    { subdomains: domains, path: '/Prod/link-tracker', params: 'redirectUrl' },
  ],
})
