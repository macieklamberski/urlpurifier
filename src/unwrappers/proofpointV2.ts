import { decodePercent } from 'trousse'
import { createQueryUnwrapper } from '../utils/factories.js'

const decodeTarget = (value: string): string => {
  return decodePercent(value.replaceAll('-', '%').replaceAll('_', '/'))
}

// Proofpoint URLDefense v2 (urldefense.proofpoint.com/v2/url?u=<encoded>). The encoded URL
// substitutes `_` for `/` and `-` for `%`, then is URL-decoded.
// Opt-in: unwrapping skips the gateway's click-time check of the target.
export const unwrapProofpointV2 = createQueryUnwrapper({
  hosts: 'urldefense.proofpoint.com',
  path: '/v2/url',
  params: ['u'],
  decode: decodeTarget,
})
